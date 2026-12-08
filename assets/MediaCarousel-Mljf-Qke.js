import{ac as It,ad as Tt,ae as Dt,af as Vt,ag as Nt,ah as Et,d as Q,h as C,K as ie,ai as $t,b as D,aj as At,e as m,z as Ee,A as ot,E as at,W as d,I as f,D as V,ak as st,al as Mt,am as Xe,an as Ke,ao as Bt,ap as jt,aq as Lt,ar as Ue,as as Ot,at as qt,au as Ft,w as re,L as be,av as Xt,Q as rt,aw as Kt,ax as ae,ay as Ye,az as se,aA as Ut,aB as Yt,aC as Wt,c as q,f as We,k as Te,o as B,u as Ze,F as he,l as Zt,i as He,g as De,m as ge,t as Qe,j as Ht,x as Qt}from"./index-BPx4nnAh.js";import{u as Gt}from"./useAvif-CWmPPcJN.js";import{c as Jt,a as en,b as tn}from"./Image-CRQ-dLlH.js";import{u as nn}from"./use-locale-TC0vN9TY.js";function on(e){return It(Tt(e).toLowerCase())}var Ge=Jt(function(e,n,a){return n=n.toLowerCase(),e+(a?on(n):n)});const it=Nt("n-carousel-methods");function an(e){Et(it,e)}function $e(e="unknown",n="component"){const a=Dt(it);return a||Vt(e,`\`${n}\` must be placed inside \`n-carousel\`.`),a}function sn(){return C("svg",{xmlns:"http://www.w3.org/2000/svg",viewBox:"0 0 16 16"},C("g",{fill:"none"},C("path",{d:"M10.26 3.2a.75.75 0 0 1 .04 1.06L6.773 8l3.527 3.74a.75.75 0 1 1-1.1 1.02l-4-4.25a.75.75 0 0 1 0-1.02l4-4.25a.75.75 0 0 1 1.06-.04z",fill:"currentColor"})))}function rn(){return C("svg",{xmlns:"http://www.w3.org/2000/svg",viewBox:"0 0 16 16"},C("g",{fill:"none"},C("path",{d:"M5.74 3.2a.75.75 0 0 0-.04 1.06L9.227 8L5.7 11.74a.75.75 0 1 0 1.1 1.02l4-4.25a.75.75 0 0 0 0-1.02l-4-4.25a.75.75 0 0 0-1.06-.04z",fill:"currentColor"})))}const ln=Q({name:"CarouselArrow",setup(e){const{mergedClsPrefixRef:n}=ie(e),{isVertical:a,isPrevDisabled:i,isNextDisabled:u,prev:h,next:R}=$e();return{mergedClsPrefix:n,isVertical:a,isPrevDisabled:i,isNextDisabled:u,prev:h,next:R}},render(){const{mergedClsPrefix:e}=this;return C("div",{class:`${e}-carousel__arrow-group`},C("div",{class:[`${e}-carousel__arrow`,this.isPrevDisabled()&&`${e}-carousel__arrow--disabled`],role:"button",onClick:this.prev},sn()),C("div",{class:[`${e}-carousel__arrow`,this.isNextDisabled()&&`${e}-carousel__arrow--disabled`],role:"button",onClick:this.next},rn()))}}),un={total:{type:Number,default:0},currentIndex:{type:Number,default:0},dotType:{type:String,default:"dot"},trigger:{type:String,default:"click"},keyboard:Boolean},cn=Q({name:"CarouselDots",props:un,setup(e){const{mergedClsPrefixRef:n}=ie(e),a=D([]),i=$e();function u(g,v){switch(g.key){case"Enter":case" ":g.preventDefault(),i.to(v);return}e.keyboard&&b(g)}function h(g){e.trigger==="hover"&&i.to(g)}function R(g){e.trigger==="click"&&i.to(g)}function b(g){var v;if(g.shiftKey||g.altKey||g.ctrlKey||g.metaKey)return;const y=(v=document.activeElement)===null||v===void 0?void 0:v.nodeName.toLowerCase();if(y==="input"||y==="textarea")return;const{code:I}=g,p=I==="PageUp"||I==="ArrowUp",z=I==="PageDown"||I==="ArrowDown",_=I==="PageUp"||I==="ArrowRight",P=I==="PageDown"||I==="ArrowLeft",$=i.isVertical(),L=$?p:_,N=$?z:P;!L&&!N||(g.preventDefault(),L&&!i.isNextDisabled()?(i.next(),w(i.currentIndexRef.value)):N&&!i.isPrevDisabled()&&(i.prev(),w(i.currentIndexRef.value)))}function w(g){var v;(v=a.value[g])===null||v===void 0||v.focus()}return At(()=>a.value.length=0),{mergedClsPrefix:n,dotEls:a,handleKeydown:u,handleMouseenter:h,handleClick:R}},render(){const{mergedClsPrefix:e,dotEls:n}=this;return C("div",{class:[`${e}-carousel__dots`,`${e}-carousel__dots--${this.dotType}`],role:"tablist"},$t(this.total,a=>{const i=a===this.currentIndex;return C("div",{"aria-selected":i,ref:u=>n.push(u),role:"button",tabindex:"0",class:[`${e}-carousel__dot`,i&&`${e}-carousel__dot--active`],key:a,onClick:()=>{this.handleClick(a)},onMouseenter:()=>{this.handleMouseenter(a)},onKeydown:u=>{this.handleKeydown(u,a)}})}))}}),xe="CarouselItem";function dn(e){var n;return((n=e.type)===null||n===void 0?void 0:n.name)===xe}const fn=Q({name:xe,setup(e){const{mergedClsPrefixRef:n}=ie(e),a=$e(Ge(xe),`n-${Ge(xe)}`),i=D(),u=m(()=>{const{value:v}=i;return v?a.getSlideIndex(v):-1}),h=m(()=>a.isPrev(u.value)),R=m(()=>a.isNext(u.value)),b=m(()=>a.isActive(u.value)),w=m(()=>a.getSlideStyle(u.value));Ee(()=>{a.addSlide(i.value)}),ot(()=>{a.removeSlide(i.value)});function g(v){const{value:y}=u;y!==void 0&&(a==null||a.onCarouselItemClick(y,v))}return{mergedClsPrefix:n,selfElRef:i,isPrev:h,isNext:R,isActive:b,index:u,style:w,handleClick:g}},render(){var e;const{$slots:n,mergedClsPrefix:a,isPrev:i,isNext:u,isActive:h,index:R,style:b}=this,w=[`${a}-carousel__slide`,{[`${a}-carousel__slide--current`]:h,[`${a}-carousel__slide--prev`]:i,[`${a}-carousel__slide--next`]:u}];return C("div",{ref:"selfElRef",class:w,role:"option",tabindex:"-1","data-index":R,"aria-hidden":!h,style:b,onClickCapture:this.handleClick},(e=n.default)===null||e===void 0?void 0:e.call(n,{isPrev:i,isNext:u,isActive:h,index:R}))}}),vn=at("carousel",`
 position: relative;
 width: 100%;
 height: 100%;
 touch-action: pan-y;
 overflow: hidden;
`,[d("slides",`
 display: flex;
 width: 100%;
 height: 100%;
 transition-timing-function: var(--n-bezier);
 transition-property: transform;
 `,[d("slide",`
 flex-shrink: 0;
 position: relative;
 width: 100%;
 height: 100%;
 outline: none;
 overflow: hidden;
 `,[V("> img",`
 display: block;
 `)])]),d("dots",`
 position: absolute;
 display: flex;
 flex-wrap: nowrap;
 `,[f("dot",[d("dot",`
 height: var(--n-dot-size);
 width: var(--n-dot-size);
 background-color: var(--n-dot-color);
 border-radius: 50%;
 cursor: pointer;
 transition:
 box-shadow .3s var(--n-bezier),
 background-color .3s var(--n-bezier);
 outline: none;
 `,[V("&:focus",`
 background-color: var(--n-dot-color-focus);
 `),f("active",`
 background-color: var(--n-dot-color-active);
 `)])]),f("line",[d("dot",`
 border-radius: 9999px;
 width: var(--n-dot-line-width);
 height: 4px;
 background-color: var(--n-dot-color);
 cursor: pointer;
 transition:
 width .3s var(--n-bezier),
 box-shadow .3s var(--n-bezier),
 background-color .3s var(--n-bezier);
 outline: none;
 `,[V("&:focus",`
 background-color: var(--n-dot-color-focus);
 `),f("active",`
 width: var(--n-dot-line-width-active);
 background-color: var(--n-dot-color-active);
 `)])])]),d("arrow",`
 transition: background-color .3s var(--n-bezier);
 cursor: pointer;
 height: 28px;
 width: 28px;
 display: flex;
 align-items: center;
 justify-content: center;
 background-color: rgba(255, 255, 255, .2);
 color: var(--n-arrow-color);
 border-radius: 8px;
 user-select: none;
 -webkit-user-select: none;
 font-size: 18px;
 `,[V("svg",`
 height: 1em;
 width: 1em;
 `),V("&:hover",`
 background-color: rgba(255, 255, 255, .3);
 `)]),f("vertical",`
 touch-action: pan-x;
 `,[d("slides",`
 flex-direction: column;
 `),f("fade",[d("slide",`
 top: 50%;
 left: unset;
 transform: translateY(-50%);
 `)]),f("card",[d("slide",`
 top: 50%;
 left: unset;
 transform: translateY(-50%) translateZ(-400px);
 `,[f("current",`
 transform: translateY(-50%) translateZ(0);
 `),f("prev",`
 transform: translateY(-100%) translateZ(-200px);
 `),f("next",`
 transform: translateY(0%) translateZ(-200px);
 `)])])]),f("usercontrol",[d("slides",[V(">",[V("div",`
 position: absolute;
 top: 50%;
 left: 50%;
 width: 100%;
 height: 100%;
 transform: translate(-50%, -50%);
 `)])])]),f("left",[d("dots",`
 transform: translateY(-50%);
 top: 50%;
 left: 12px;
 flex-direction: column;
 `,[f("line",[d("dot",`
 width: 4px;
 height: var(--n-dot-line-width);
 margin: 4px 0;
 transition:
 height .3s var(--n-bezier),
 box-shadow .3s var(--n-bezier),
 background-color .3s var(--n-bezier);
 outline: none;
 `,[f("active",`
 height: var(--n-dot-line-width-active);
 `)])])]),d("dot",`
 margin: 4px 0;
 `)]),d("arrow-group",`
 position: absolute;
 display: flex;
 flex-wrap: nowrap;
 `),f("vertical",[d("arrow",`
 transform: rotate(90deg);
 `)]),f("show-arrow",[f("bottom",[d("dots",`
 transform: translateX(0);
 bottom: 18px;
 left: 18px;
 `)]),f("top",[d("dots",`
 transform: translateX(0);
 top: 18px;
 left: 18px;
 `)]),f("left",[d("dots",`
 transform: translateX(0);
 top: 18px;
 left: 18px;
 `)]),f("right",[d("dots",`
 transform: translateX(0);
 top: 18px;
 right: 18px;
 `)])]),f("left",[d("arrow-group",`
 bottom: 12px;
 left: 12px;
 flex-direction: column;
 `,[V("> *:first-child",`
 margin-bottom: 12px;
 `)])]),f("right",[d("dots",`
 transform: translateY(-50%);
 top: 50%;
 right: 12px;
 flex-direction: column;
 `,[f("line",[d("dot",`
 width: 4px;
 height: var(--n-dot-line-width);
 margin: 4px 0;
 transition:
 height .3s var(--n-bezier),
 box-shadow .3s var(--n-bezier),
 background-color .3s var(--n-bezier);
 outline: none;
 `,[f("active",`
 height: var(--n-dot-line-width-active);
 `)])])]),d("dot",`
 margin: 4px 0;
 `),d("arrow-group",`
 bottom: 12px;
 right: 12px;
 flex-direction: column;
 `,[V("> *:first-child",`
 margin-bottom: 12px;
 `)])]),f("top",[d("dots",`
 transform: translateX(-50%);
 top: 12px;
 left: 50%;
 `,[f("line",[d("dot",`
 margin: 0 4px;
 `)])]),d("dot",`
 margin: 0 4px;
 `),d("arrow-group",`
 top: 12px;
 right: 12px;
 `,[V("> *:first-child",`
 margin-right: 12px;
 `)])]),f("bottom",[d("dots",`
 transform: translateX(-50%);
 bottom: 12px;
 left: 50%;
 `,[f("line",[d("dot",`
 margin: 0 4px;
 `)])]),d("dot",`
 margin: 0 4px;
 `),d("arrow-group",`
 bottom: 12px;
 right: 12px;
 `,[V("> *:first-child",`
 margin-right: 12px;
 `)])]),f("fade",[d("slide",`
 position: absolute;
 opacity: 0;
 transition-property: opacity;
 pointer-events: none;
 `,[f("current",`
 opacity: 1;
 pointer-events: auto;
 `)])]),f("card",[d("slides",`
 perspective: 1000px;
 `),d("slide",`
 position: absolute;
 left: 50%;
 opacity: 0;
 transform: translateX(-50%) translateZ(-400px);
 transition-property: opacity, transform;
 `,[f("current",`
 opacity: 1;
 transform: translateX(-50%) translateZ(0);
 z-index: 1;
 `),f("prev",`
 opacity: 0.4;
 transform: translateX(-100%) translateZ(-200px);
 `),f("next",`
 opacity: 0.4;
 transform: translateX(0%) translateZ(-200px);
 `)])])]);function pn(e){const{length:n}=e;return n>1&&(e.push(Je(e[0],0,"append")),e.unshift(Je(e[n-1],n-1,"prepend"))),e}function Je(e,n,a){return st(e,{key:`carousel-item-duplicate-${n}-${a}`})}function et(e,n,a){return n===1?0:a?e===0?n-3:e===n-1?0:e-1:e}function Ve(e,n){return n?e+1:e}function hn(e,n,a){return e<0?null:e===0?a?n-1:null:e-1}function gn(e,n,a){return e>n-1?null:e===n-1?a?0:null:e+1}function mn(e,n){return n&&e>3?e-2:e}function tt(e){return window.TouchEvent&&e instanceof window.TouchEvent}function nt(e,n){let{offsetWidth:a,offsetHeight:i}=e;if(n){const u=getComputedStyle(e);a=a-Number.parseFloat(u.getPropertyValue("padding-left"))-Number.parseFloat(u.getPropertyValue("padding-right")),i=i-Number.parseFloat(u.getPropertyValue("padding-top"))-Number.parseFloat(u.getPropertyValue("padding-bottom"))}return{width:a,height:i}}function me(e,n,a){return e<n?n:e>a?a:e}function xn(e){if(e===void 0)return 0;if(typeof e=="number")return e;const n=/^((\d+)?\.?\d+?)(ms|s)?$/,a=e.match(n);if(a){const[,i,,u="ms"]=a;return Number(i)*(u==="ms"?1:1e3)}return 0}const bn=["transitionDuration","transitionTimingFunction"],wn=Object.assign(Object.assign({},be.props),{defaultIndex:{type:Number,default:0},currentIndex:Number,showArrow:Boolean,dotType:{type:String,default:"dot"},dotPlacement:{type:String,default:"bottom"},slidesPerView:{type:[Number,String],default:1},spaceBetween:{type:Number,default:0},centeredSlides:Boolean,direction:{type:String,default:"horizontal"},autoplay:Boolean,interval:{type:Number,default:5e3},loop:{type:Boolean,default:!0},effect:{type:String,default:"slide"},showDots:{type:Boolean,default:!0},trigger:{type:String,default:"click"},transitionStyle:{type:Object,default:()=>({transitionDuration:"300ms"})},transitionProps:Object,draggable:Boolean,prevSlideStyle:[Object,String],nextSlideStyle:[Object,String],touchable:{type:Boolean,default:!0},mousewheel:Boolean,keyboard:Boolean,"onUpdate:currentIndex":Function,onUpdateCurrentIndex:Function});let Ne=!1;const yn=Q({name:"Carousel",props:wn,slots:Object,setup(e){const{mergedClsPrefixRef:n,inlineThemeDisabled:a}=ie(e),i=D(null),u=D(null),h=D([]),R={value:[]},b=m(()=>e.direction==="vertical"),w=m(()=>b.value?"height":"width"),g=m(()=>b.value?"bottom":"right"),v=m(()=>e.effect==="slide"),y=m(()=>e.loop&&e.slidesPerView===1&&v.value),I=m(()=>e.effect==="custom"),p=m(()=>!v.value||e.centeredSlides?1:e.slidesPerView),z=m(()=>I.value?1:e.slidesPerView),_=m(()=>p.value==="auto"||e.slidesPerView==="auto"&&e.centeredSlides),P=D({width:0,height:0}),$=D(0),L=m(()=>{const{value:t}=h;if(!t.length)return[];$.value;const{value:o}=_;if(o)return t.map(S=>nt(S));const{value:s}=z,{value:l}=P,{value:c}=w;let r=l[c];if(s!=="auto"){const{spaceBetween:S}=e,E=r-(s-1)*S,pe=1/Math.max(1,s);r=E*pe}const x=Object.assign(Object.assign({},l),{[c]:r});return t.map(()=>x)}),N=m(()=>{const{value:t}=L;if(!t.length)return[];const{centeredSlides:o,spaceBetween:s}=e,{value:l}=w,{[l]:c}=P.value;let r=0;return t.map(({[l]:x})=>{let S=r;return o&&(S+=(x-c)/2),r+=x+s,S})}),G=D(!1),X=m(()=>{const{transitionStyle:t}=e;return t?Ue(t,bn):{}}),K=m(()=>I.value?0:xn(X.value.transitionDuration)),k=m(()=>{const{value:t}=h;if(!t.length)return[];const o=!(_.value||z.value===1),s=x=>{if(o){const{value:S}=w;return{[S]:`${L.value[x][S]}px`}}};if(I.value)return t.map((x,S)=>s(S));const{effect:l,spaceBetween:c}=e,{value:r}=g;return t.reduce((x,S,E)=>{const pe=Object.assign(Object.assign({},s(E)),{[`margin-${r}`]:`${c}px`});return x.push(pe),G.value&&(l==="fade"||l==="card")&&Object.assign(pe,X.value),x},[])}),T=m(()=>{const{value:t}=p,{length:o}=h.value;if(t!=="auto")return Math.max(o-t,0)+1;{const{value:s}=L,{length:l}=s;if(!l)return o;const{value:c}=N,{value:r}=w,x=P.value[r];let S=s[s.length-1][r],E=l;for(;E>1&&S<x;)E--,S+=c[E]-c[E-1];return me(E+1,1,l)}}),J=m(()=>mn(T.value,y.value)),lt=Ve(e.defaultIndex,y.value),we=D(et(lt,T.value,y.value)),j=nn(Ot(e,"currentIndex"),we),A=m(()=>Ve(j.value,y.value));function ee(t){var o,s;t=me(t,0,T.value-1);const l=et(t,T.value,y.value),{value:c}=j;l!==j.value&&(we.value=l,(o=e["onUpdate:currentIndex"])===null||o===void 0||o.call(e,l,c),(s=e.onUpdateCurrentIndex)===null||s===void 0||s.call(e,l,c))}function ye(t=A.value){return hn(t,T.value,e.loop)}function Se(t=A.value){return gn(t,T.value,e.loop)}function ut(t){const o=Y(t);return o!==null&&ye()===o&&T.value>1}function ct(t){const o=Y(t);return o!==null&&Se()===o&&T.value>1}function Ae(t){return A.value===Y(t)}function dt(t){return j.value===t}function Me(){return ye()===null}function Be(){return Se()===null}let U=0;function Ce(t){const o=me(Ve(t,y.value),0,T.value);(t!==j.value||o!==A.value)&&ee(o)}function le(){const t=ye();t!==null&&(U=-1,ee(t))}function te(){const t=Se();t!==null&&(U=1,ee(t))}let M=!1;function ft(){(!M||!y.value)&&le()}function vt(){(!M||!y.value)&&te()}let F=0;const _e=D({});function ue(t,o=0){_e.value=Object.assign({},X.value,{transform:b.value?`translateY(${-t}px)`:`translateX(${-t}px)`,transitionDuration:`${o}ms`})}function ne(t=0){v.value?ke(A.value,t):F!==0&&(!M&&t>0&&(M=!0),ue(F=0,t))}function ke(t,o){const s=je(t);s!==F&&o>0&&(M=!0),F=je(A.value),ue(s,o)}function je(t){let o;return t>=T.value-1?o=Le():o=N.value[t]||0,o}function Le(){if(p.value==="auto"){const{value:t}=w,{[t]:o}=P.value,{value:s}=N,l=s[s.length-1];let c;if(l===void 0)c=o;else{const{value:r}=L;c=l+r[r.length-1][t]}return c-o}else{const{value:t}=N;return t[T.value-1]||0}}const oe={currentIndexRef:j,to:Ce,prev:ft,next:vt,isVertical:()=>b.value,isHorizontal:()=>!b.value,isPrev:ut,isNext:ct,isActive:Ae,isPrevDisabled:Me,isNextDisabled:Be,getSlideIndex:Y,getSlideStyle:gt,addSlide:pt,removeSlide:ht,onCarouselItemClick:mt};an(oe);function pt(t){t&&h.value.push(t)}function ht(t){if(!t)return;const o=Y(t);o!==-1&&h.value.splice(o,1)}function Y(t){return typeof t=="number"?t:t?h.value.indexOf(t):-1}function gt(t){const o=Y(t);if(o!==-1){const s=[k.value[o]],l=oe.isPrev(o),c=oe.isNext(o);return l&&s.push(e.prevSlideStyle||""),c&&s.push(e.nextSlideStyle||""),Ut(s)}}let ze=0,Pe=0,O=0,Re=0,ce=!1,Ie=!1;function mt(t,o){let s=!M&&!ce&&!Ie;e.effect==="card"&&s&&!Ae(t)&&(Ce(t),s=!1),s||(o.preventDefault(),o.stopPropagation())}let de=null;function fe(){de&&(clearInterval(de),de=null)}function W(){fe(),!e.autoplay||J.value<2||(de=window.setInterval(te,e.interval))}function Oe(t){var o;if(Ne||!(!((o=u.value)===null||o===void 0)&&o.contains(Kt(t))))return;Ne=!0,ce=!0,Ie=!1,Re=Date.now(),fe(),t.type!=="touchstart"&&!t.target.isContentEditable&&t.preventDefault();const s=tt(t)?t.touches[0]:t;b.value?Pe=s.clientY:ze=s.clientX,e.touchable&&(ae("touchmove",document,ve),ae("touchend",document,Z),ae("touchcancel",document,Z)),e.draggable&&(ae("mousemove",document,ve),ae("mouseup",document,Z))}function ve(t){const{value:o}=b,{value:s}=w,l=tt(t)?t.touches[0]:t,c=o?l.clientY-Pe:l.clientX-ze,r=P.value[s];O=me(c,-r,r),t.cancelable&&t.preventDefault(),v.value&&ue(F-O,0)}function Z(){const{value:t}=A;let o=t;if(!M&&O!==0&&v.value){const s=F-O,l=[...N.value.slice(0,T.value-1),Le()];let c=null;for(let r=0;r<l.length;r++){const x=Math.abs(l[r]-s);if(c!==null&&c<x)break;c=x,o=r}}if(o===t){const s=Date.now()-Re,{value:l}=w,c=P.value[l];O>c/2||O/s>.4?le():(O<-c/2||O/s<-.4)&&te()}o!==null&&o!==t?(Ie=!0,ee(o),Ye(()=>{(!y.value||we.value!==j.value)&&ne(K.value)})):ne(K.value),qe(),W()}function qe(){ce&&(Ne=!1),ce=!1,ze=0,Pe=0,O=0,Re=0,se("touchmove",document,ve),se("touchend",document,Z),se("touchcancel",document,Z),se("mousemove",document,ve),se("mouseup",document,Z)}function xt(){if(v.value&&M){const{value:t}=A;ke(t,0)}else W();v.value&&(_e.value.transitionDuration="0ms"),M=!1}function bt(t){if(t.preventDefault(),M)return;let{deltaX:o,deltaY:s}=t;t.shiftKey&&!o&&(o=s);const l=-1,c=1,r=(o||s)>0?c:l;let x=0,S=0;b.value?S=r:x=r;const E=10;(S*s>=E||x*o>=E)&&(r===c&&!Be()?te():r===l&&!Me()&&le())}function wt(){P.value=nt(i.value,!0),W()}function yt(){_.value&&$.value++}function St(){e.autoplay&&fe()}function Ct(){e.autoplay&&W()}Ee(()=>{qt(W),requestAnimationFrame(()=>G.value=!0)}),ot(()=>{qe(),fe()}),Ft(()=>{const{value:t}=h,{value:o}=R,s=new Map,l=r=>s.has(r)?s.get(r):-1;let c=!1;for(let r=0;r<t.length;r++){const x=o.findIndex(S=>S.el===t[r]);x!==r&&(c=!0),s.set(t[r],x)}c&&t.sort((r,x)=>l(r)-l(x))}),re(A,(t,o)=>{if(t===o){U=0;return}if(W(),v.value){if(y.value){const{value:s}=T;U===-1&&o===1&&t===s-2?t=0:U===1&&o===s-2&&t===1&&(t=s-1)}ke(t,K.value)}else ne();U=0},{immediate:!0}),re([y,p],()=>void Ye(()=>{ee(A.value)})),re(N,()=>{v.value&&ne()},{deep:!0}),re(v,t=>{t?ne():(M=!1,ue(F=0))});const _t=m(()=>({onTouchstartPassive:e.touchable?Oe:void 0,onMousedown:e.draggable?Oe:void 0,onWheel:e.mousewheel?bt:void 0})),kt=m(()=>Object.assign(Object.assign({},Ue(oe,["to","prev","next","isPrevDisabled","isNextDisabled"])),{total:J.value,currentIndex:j.value})),zt=m(()=>({total:J.value,currentIndex:j.value,to:oe.to})),Pt={getCurrentIndex:()=>j.value,to:Ce,prev:le,next:te},Rt=be("Carousel","-carousel",vn,Xt,e,n),Fe=m(()=>{const{common:{cubicBezierEaseInOut:t},self:{dotSize:o,dotColor:s,dotColorActive:l,dotColorFocus:c,dotLineWidth:r,dotLineWidthActive:x,arrowColor:S}}=Rt.value;return{"--n-bezier":t,"--n-dot-color":s,"--n-dot-color-focus":c,"--n-dot-color-active":l,"--n-dot-size":o,"--n-dot-line-width":r,"--n-dot-line-width-active":x,"--n-arrow-color":S}}),H=a?rt("carousel",void 0,Fe,e):void 0;return Object.assign(Object.assign({mergedClsPrefix:n,selfElRef:i,slidesElRef:u,slideVNodes:R,duplicatedable:y,userWantsControl:I,autoSlideSize:_,realIndex:A,slideStyles:k,translateStyle:_e,slidesControlListeners:_t,handleTransitionEnd:xt,handleResize:wt,handleSlideResize:yt,handleMouseenter:St,handleMouseleave:Ct,isActive:dt,arrowSlotProps:kt,dotSlotProps:zt},Pt),{cssVars:a?void 0:Fe,themeClass:H==null?void 0:H.themeClass,onRender:H==null?void 0:H.onRender})},render(){var e;const{mergedClsPrefix:n,showArrow:a,userWantsControl:i,slideStyles:u,dotType:h,dotPlacement:R,slidesControlListeners:b,transitionProps:w={},arrowSlotProps:g,dotSlotProps:v,$slots:{default:y,dots:I,arrow:p}}=this,z=y&&Mt(y())||[];let _=Sn(z);return _.length||(_=z.map(P=>C(fn,null,{default:()=>st(P)}))),this.duplicatedable&&(_=pn(_)),this.slideVNodes.value=_,this.autoSlideSize&&(_=_.map(P=>C(Xe,{onResize:this.handleSlideResize},{default:()=>P}))),(e=this.onRender)===null||e===void 0||e.call(this),C("div",Object.assign({ref:"selfElRef",class:[this.themeClass,`${n}-carousel`,this.direction==="vertical"&&`${n}-carousel--vertical`,this.showArrow&&`${n}-carousel--show-arrow`,`${n}-carousel--${R}`,`${n}-carousel--${this.direction}`,`${n}-carousel--${this.effect}`,i&&`${n}-carousel--usercontrol`],style:this.cssVars},b,{onMouseenter:this.handleMouseenter,onMouseleave:this.handleMouseleave}),C(Xe,{onResize:this.handleResize},{default:()=>C("div",{ref:"slidesElRef",class:`${n}-carousel__slides`,role:"listbox",style:this.translateStyle,onTransitionend:this.handleTransitionEnd},i?_.map((P,$)=>C("div",{style:u[$],key:$},Bt(C(Lt,Object.assign({},w),{default:()=>P}),[[jt,this.isActive($)]]))):_)}),this.showDots&&v.total>1&&Ke(I,v,()=>[C(cn,{key:h+R,total:v.total,currentIndex:v.currentIndex,dotType:h,trigger:this.trigger,keyboard:this.keyboard})]),a&&Ke(p,g,()=>[C(ln,null)]))}});function Sn(e){return e.reduce((n,a)=>(dn(a)&&n.push(a),n),[])}const Cn=at("blockquote",`
 font-size: var(--n-font-size);
 line-height: var(--n-line-height);
 margin: 0;
 margin-top: 12px;
 margin-bottom: 12px;
 box-sizing: border-box;
 padding-left: 12px;
 border-left: 4px solid var(--n-prefix-color);
 color: var(--n-text-color);
 transition:
 color .3s var(--n-bezier),
 border-color .3s var(--n-bezier);
`,[V("&:first-child",{marginTop:0}),V("&:last-child",{marginBottom:0}),f("align-text",{marginLeft:"-16px"})]),_n=Object.assign(Object.assign({},be.props),{alignText:Boolean}),An=Q({name:"Blockquote",props:_n,setup(e){const{mergedClsPrefixRef:n,inlineThemeDisabled:a}=ie(e),i=be("Typography","-blockquote",Cn,Yt,e,n),u=m(()=>{const{common:{cubicBezierEaseInOut:R},self:{blockquoteTextColor:b,blockquotePrefixColor:w,blockquoteLineHeight:g,blockquoteFontSize:v}}=i.value;return{"--n-bezier":R,"--n-font-size":v,"--n-line-height":g,"--n-prefix-color":w,"--n-text-color":b}}),h=a?rt("blockquote",void 0,u,e):void 0;return{mergedClsPrefix:n,cssVars:a?void 0:u,themeClass:h==null?void 0:h.themeClass,onRender:h==null?void 0:h.onRender}},render(){var e;const{mergedClsPrefix:n}=this;return(e=this.onRender)===null||e===void 0||e.call(this),C("blockquote",{class:[`${n}-blockquote`,this.themeClass,this.alignText&&`${n}-blockquote--align-text`],style:this.cssVars},this.$slots)}});function kn(){const e=D(!1),n=()=>{e.value=window.innerWidth<=768};return Ee(()=>{n(),window.addEventListener("resize",n)}),Wt(()=>{window.removeEventListener("resize",n)}),{isMobile:e}}const zn={class:"carousel-div"},Pn=["src","alt","onError"],Rn=["src"],In={key:0,class:"carousel-description squid-description"},Tn={key:1,class:"carousel-description"},Dn=Q({__name:"MediaCarousel",props:{media:{}},setup(e){const n=D(0),{isMobile:a}=kn(),i=e,u=D(new Set);re(n,p=>{const z=i.media.length;if(!z)return;const _=new Set(u.value);[p-1,p,p+1].forEach(P=>_.add((P+z)%z)),u.value=_},{immediate:!0});const{deriveAvifPath:h,getPreferredImage:R}=Gt(),b=D(new Set),w=D(new Set);function g(p){return p.type!=="image"||w.value.has(p.src)?p.src:R(p.src)}function v(p){return h(p.src)}function y(p){if(!b.value.has(p.src)){const z=new Set(b.value);z.add(p.src),b.value=z}}function I(p){if(!w.value.has(p.src)){const z=new Set(w.value);z.add(p.src),w.value=z}}return(p,z)=>{const _=tn,P=yn,$=Ht("RouterLink"),L=en;return B(),q("div",zn,[We(L,null,{default:Te(()=>{var N,G,X,K;return[We(P,{class:"carousel","show-arrow":!Ze(a),"show-dots":Ze(a),"dot-type":"line","onUpdate:currentIndex":z[0]||(z[0]=k=>n.value=k)},{default:Te(()=>[(B(!0),q(he,null,Zt(p.media,(k,T)=>(B(),q(he,{key:k.src},[k.type==="image"?(B(),He(_,{key:0,class:"carousel-media",src:u.value.has(T)?g(k):void 0,"preview-src":g(k),alt:(k==null?void 0:k.description)||"no description here blind person, sorry","object-fit":"contain",onError:J=>I(k)},null,8,["src","preview-src","alt","onError"])):k.type==="video"?(B(),q(he,{key:1},[b.value.has(k.src)?(B(),q("video",{key:1,class:"carousel-media",src:k.src,autoplay:"",loop:"",muted:"",playsinline:"",preload:"auto"},null,8,Rn)):(B(),q("img",{key:0,class:"carousel-avif",src:u.value.has(T)?v(k):void 0,alt:(k==null?void 0:k.description)||"video (avif) placeholder",onError:J=>y(k)},null,40,Pn))],64)):De("",!0)],64))),128))]),_:1},8,["show-arrow","show-dots"]),(N=p.media[n.value])!=null&&N.description||(G=p.media[n.value])!=null&&G.linkTo?(B(),q("div",In,[ge(" [ "),(X=p.media[n.value])!=null&&X.description?(B(),q(he,{key:0},[ge(Qe(p.media[n.value].description),1)],64)):De("",!0),(K=p.media[n.value])!=null&&K.linkTo?(B(),He($,{key:1,to:p.media[n.value].linkTo,class:"carousel-link aquid-good"},{default:Te(()=>[ge(Qe(p.media[n.value].linkLabel||""),1)]),_:1},8,["to"])):De("",!0),ge(" ] ")])):(B(),q("div",Tn))]}),_:1})])}}}),Mn=Qt(Dn,[["__scopeId","data-v-b531a8ff"]]);export{Mn as M,An as _};
