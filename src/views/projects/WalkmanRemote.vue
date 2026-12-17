<template>
  <ProjectTemplate id="walkman-remote" :media="media">
    <n-p class="squid-semi-title">The Story</n-p>
    <n-p>
      My NW-A35 is still my go-to music player, and Sony made a tiny Bluetooth remote for it - the RMT-NWS20. It's long discontinued
      and the few left online go for 100€+, but at the end of the day it's just a <Abbr title="Bluetooth Low Energy">BLE</Abbr> device with five buttons,
      so I figured I could make one: an ESP32-C3 pretending to be the remote, driven from a web page.
      Web Bluetooth can only be a central (it connects to things, nothing can connect to it), so the page talks to the board over Web Serial
      and the board does the Bluetooth part.
    </n-p>
    <n-p>
      Side note: the Remote Control Settings menu is region locked and doesn't show up on my EU unit - Walkman One can turn it on for any region,
      so that part was sorted before any of this started.
    </n-p>

    <n-p class="squid-semi-title">First Try - Guessing</n-p>
    <n-p>
      The plan was to just look like a remote: name it RMT-NWS20, give it Sony's vendor ID, a remote control appearance and the standard
      <Abbr title="HID over GATT Profile">HOGP</Abbr> service. Nothing - the Walkman just kept searching. So I added a sweep to the firmware:
      14 advertisement variants mixing names, appearances, service lists and Sony's company ID, each one on air for a few seconds while the Walkman searched.
      Still nothing. Without knowing what the Walkman actually looks for, I was guessing in the dark.
    </n-p>

    <n-p class="squid-semi-title">Opening Up the Firmware</n-p>
    <n-p>
      The only place that answer exists is the Walkman's own firmware, and Sony still hosts the updaters. The steps to get from the updater to something readable:
    </n-p>
    <n-ul>
      <n-li>Updater: <span class="squid-text-alt">the NW-A30 updater is a 103MB InstallShield exe, with the firmware package (<span class="mono">NW_WM_FW.UPG</span>) inside it.</span></n-li>
      <n-li>Decrypting: <span class="squid-text-alt">Rockbox's upgtool knows these packages - I ported it to Python, gave it the A30 model key and got 9 entries out, with both the MD5s and Sony's signature checking out.</span></n-li>
      <n-li>Filesystem: <span class="squid-text-alt">entry 6 is the system partition - an 838MB ext4 image, zlib compressed in chunks. Unpacked, debugfs dumped the whole thing.</span></n-li>
    </n-ul>
    <n-p>
      Inside it's Linux on a MediaTek MT8590, with the UI in a Qt app (<span class="mono">HgrmMediaPlayerApp</span>) and Sony's Bluetooth code split across
      a handful of libraries - <span class="mono">libBtBleCommonService</span>, <span class="mono">libBtBleRemoteService</span>, <span class="mono">libBleFunctionHandler</span>...
      First surprise: the string RMT-NWS20 isn't anywhere in the filesystem. The Walkman never looks at the remote's name, which already explains half of the sweep.
    </n-p>

    <n-p class="squid-semi-title">The Red Herring</n-p>
    <n-p>
      I didn't have Ghidra installed, so this was all objdump in Thumb mode plus the symbol names Sony left in the libraries.
      <span class="mono">libBleFunctionHandler</span> has a function that takes a 128 bit UUID and accepts only 0x3E00, 0x3E01 or 0x3E02 -
      it looked exactly like a scan filter. I advertised 0x3E00 as a 16 bit UUID, then as a full 128 bit UUID, then as manufacturer data... nothing.
      Turns out nothing ever calls that function: no library imports it and its own library never jumps to it. Dead code.
    </n-p>

    <n-p class="squid-semi-title">Finding the Real Filter</n-p>
    <n-p>
      Second surprise: the Qt app doesn't link any Bluetooth library at all. It gets scan results from <span class="mono">BtBleCommonService</span> over binder
      (Android style <Abbr title="inter-process communication">IPC</Abbr>), and that service isn't stripped. Its <span class="mono">NotifyScanResult</span> pulls the
      manufacturer data out of every advertisement and only passes a device up if that data is at least 4 bytes long, starting with Sony's company ID 0x012D
      followed by 0x0001 - <span class="mono">2D 01 01 00</span> on the wire.
    </n-p>
    <n-p>
      The app is stripped, so to find its side I went from a log string - "Scan Success. Sony Remote Control Found" - and searched the disassembly for the
      instruction pairs that build a pointer to it. Right before logging that, the handler also wants a complete local name in the same advertisement,
      but it never reads what it says (a blank name just shows the address). No other checks after that - it stops scanning and connects.
      And the kicker: the sweep's "Sony company ID" variant was sending just <span class="mono">2D 01</span>. Two bytes short.
    </n-p>
    <div class="byte-table">
      <n-table size="small" :single-line="false">
        <thead>
          <tr>
            <th>Bytes</th>
            <th>What</th>
            <th>Does the Walkman care?</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td class="mono">02 01 06</td>
            <td>Flags</td>
            <td>Standard, kept in</td>
          </tr>
          <tr>
            <td class="mono">03 19 80 01</td>
            <td>Appearance - remote control</td>
            <td>No</td>
          </tr>
          <tr>
            <td class="mono">03 03 12 18</td>
            <td>HID service (0x1812)</td>
            <td>Not for the scan</td>
          </tr>
          <tr>
            <td class="mono">05 FF 2D 01 01 00</td>
            <td>Manufacturer data - Sony + 0x0001</td>
            <td><span class="squid-text-alt">Yes - this is the filter</span></td>
          </tr>
          <tr>
            <td class="mono">0A 09 RMT-NWS20</td>
            <td>Complete local name</td>
            <td><span class="squid-text-alt">Has to be there - any text works</span></td>
          </tr>
        </tbody>
      </n-table>
    </div>

    <n-p class="squid-semi-title">Connected but Mute</n-p>
    <n-p>
      With the new advertisement the Walkman found the board, paired and subscribed to the key reports straight away - but none of the buttons did anything.
      The report parser (<span class="mono">BtBleRemoteParserRita</span> - Rita is probably Sony's codename for the remote, no relation to
      <router-link :to="{ name: 'comando-rita' }"><n-a>this Rita</n-a></router-link>) only takes a report of exactly 4 bytes, with the buttons as bits in byte 1.
      I was sending 4 bytes under report ID 1, and the HID host puts the report ID in front - 5 bytes, dropped every time.
      I made the report layout switchable from the web page and tried them: report ID 1 with a 3 byte payload is the one that works.
      The host turns it into the report ID plus 3 bytes, the parser gets its 4, and every button works.
    </n-p>
    <div class="byte-table">
      <n-table size="small" :single-line="false">
        <thead>
          <tr>
            <th>Bit (byte 1)</th>
            <th>Button</th>
          </tr>
        </thead>
        <tbody>
          <tr><td class="mono">0x01</td><td>Next</td></tr>
          <tr><td class="mono">0x02</td><td>Previous</td></tr>
          <tr><td class="mono">0x10</td><td>Play / Pause</td></tr>
          <tr><td class="mono">0x40</td><td>Volume +</td></tr>
          <tr><td class="mono">0x80</td><td>Volume -</td></tr>
        </tbody>
      </n-table>
    </div>

    <n-p class="squid-semi-title">Cutting Out the Board</n-p>
    <n-p>
      With the board working, the obvious next question was whether I needed it at all. Web Bluetooth can't be a peripheral, but a normal Android app can:
      <span class="mono">BluetoothGattServer</span> hosts the HID service and <span class="mono">BluetoothLeAdvertiser</span> puts out the same advertisement -
      Sony's <span class="mono">2D 01 01 00</span> plus the phone's name. The Walkman found the phone, connected, and... asked for a PIN.
    </n-p>
    <n-p>
      Back to the firmware. Pairing goes through the Bluetooth stack's standard table: if a device says it has no keyboard and no display
      (NoInputNoOutput, like the real remote and the ESP32), it gets Just Works - silent, no code. Anything else gets a passkey.
      A phone says it has a screen and a keyboard, and Android gives apps no way to change that, so the Walkman wanted a 6 digit code that nothing ever shows.
      I tried 000000 and 123456 anyway. It's random.
    </n-p>
    <n-p>
      The way out was to skip pairing altogether. It only starts because the HID characteristics ask for encryption - drop that requirement
      and the Walkman just reads the report map, subscribes to the key reports and takes the button presses. No PIN, all five buttons working from the phone.
    </n-p>
    <n-p>
      The catch: for the Walkman, "saving a remote" means bonding - keeping the keys from pairing - and with no pairing there's nothing to keep.
      So the phone works while it's connected, but it never shows up in the remote list and doesn't come back on its own; it has to be added again every session.
      And bonding needs the silent pairing a phone can't do. So the app is the quick, no-hardware remote, and the ESP32 stays as the one the Walkman remembers.
    </n-p>

    <n-p class="squid-semi-title">Key Features</n-p>
    <n-ul>
      <n-li>Passes as the Real Thing: <span class="squid-text-alt">the Walkman finds it in Add Remote Control, pairs and bonds like it would with the RMT-NWS20.</span></n-li>
      <n-li>All Five Buttons: <span class="squid-text-alt">play/pause, next, previous and volume, held for as long as you hold them, several at once if you want.</span></n-li>
      <n-li>Web Remote: <span class="squid-text-alt">on-screen buttons plus keyboard shortcuts (space and the arrow keys), and a live status - advertising, connected, paired, listening.</span></n-li>
      <n-li>Everything Editable Live: <span class="squid-text-alt">name, appearance, PnP ID, manufacturer data, a raw advertisement override and the report layout, saved on the board.</span></n-li>
      <n-li>Sweep Mode: <span class="squid-text-alt">cycles advertisement variants until something connects - not needed anymore, but it's what you'd want for the next mystery device.</span></n-li>
      <n-li>Android App: <span class="squid-text-alt">the remote's face on the phone, no board needed, plus media controls on the lock screen and the phone's volume rocker while the remote is open. It keeps running with the screen off and reports the phone's battery as the remote's - but the Walkman won't save it (see above).</span></n-li>
    </n-ul>

    <n-p class="squid-semi-title">Tech Stack</n-p>
    <n-ul>
      <n-li>Board: <span class="squid-text-alt">ESP32-C3 over its native USB</span></n-li>
      <n-li>Firmware: <span class="squid-text-alt">C++ on PlatformIO with the Arduino core and NimBLE-Arduino</span></n-li>
      <n-li>Web Page: <span class="squid-text-alt">plain HTML/JS on the Web Serial API</span></n-li>
      <n-li>Android App: <span class="squid-text-alt">plain Java on the Android SDK (GATT server, LE advertiser, a foreground service), built with the command-line tools - no Gradle</span></n-li>
      <n-li>Firmware Extraction: <span class="squid-text-alt">a Python port of Rockbox's upgtool (pycryptodome) and debugfs from e2fsprogs</span></n-li>
      <n-li>Disassembly: <span class="squid-text-alt">LLVM objdump in Thumb mode plus a small Python script to find string references in the stripped app</span></n-li>
    </n-ul>

    <n-p class="squid-semi-title">Challenges &amp; Lessons Learned</n-p>
    <n-p>
      The 0x3E00 detour was the big one: I read that function right, but never checked that anything actually called it, and lost a round of
      testing to it. Now the first question about any promising function is "who calls this?". The other lesson is that blind sweeping can't find a filter that wants
      4 exact bytes - 2D 01 was in the sweep all along, just not 2D 01 01 00. Once the firmware was open, the fix for each problem was a one line change.
    </n-p>
    <n-p>
      The phone taught a different one: when a security step is in the way, check whether the other side actually requires it.
      The Walkman only asked for a PIN because my app asked for encryption.
    </n-p>

    <n-p class="squid-semi-title">Links</n-p>
    <n-ul>
      <n-li><n-a href="https://github.com/Rockbox/rockbox/tree/master/utils/nwztools" target="_blank">[Rockbox nwztools / upgtool]</n-a></n-li>
      <n-li><n-a href="https://github.com/h2zero/NimBLE-Arduino" target="_blank">[NimBLE-Arduino]</n-a></n-li>
      <n-li><n-a href="https://commons.wikimedia.org/wiki/File:Walkman_TPS-L2.jpg" target="_blank">[Walkman TPS-L2 photo - Anna Gerdén, Tekniska museet, CC BY-SA 3.0]</n-a></n-li>
      <n-li><n-a href="walkman-remote/privacy.html" target="_blank">[Android app privacy policy]</n-a></n-li>
    </n-ul>
  </ProjectTemplate>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import ProjectTemplate from '../../components/ProjectTemplate.vue';
import Abbr from '../../components/Abbr.vue';
import { IMedia } from '../../models/media';

const media = ref<IMedia[]>([
  { type: 'image', src: 'walkman-remote/images/web-ui.png', description: "the web page - the remote on the left, the sweep and the identity editor on the right" },
  { type: 'image', src: 'walkman-remote/images/android-app.png', description: "the Android app - the RMT-NWS20's face, zoomed in to fill the screen, the green lamp meaning the Walkman is listening" },
  { type: 'image', src: 'walkman-remote/images/media-card.png', description: "the media controls in the notification shade and on the lock screen (card photo: Walkman TPS-L2 by Anna Gerdén, Tekniska museet, CC BY-SA 3.0, via Wikimedia Commons)" }
]);
</script>

<style scoped lang="sass">
.mono
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace
  font-size: 0.92em

.byte-table
  margin: 4px 0 16px
  overflow-x: auto

  td.mono
    white-space: nowrap
</style>
