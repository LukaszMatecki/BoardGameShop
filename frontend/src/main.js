import "./assets/main.css"

import { createApp, watch } from "vue"
import { t, language } from "./i18n.js"
import App from "./App.vue"
import router from "./router"

import { createNotivue } from "notivue"
import "notivue/notification.css"
import "notivue/animations.css"

const app = createApp(App)
app.config.globalProperties.$t=t
app.directive("localize",{
 mounted(el){
  const texts=new WeakMap(),attrs=new WeakMap();let observer
  const scan=()=>{const target=document.body;if(!target)return;observer?.disconnect();const walker=document.createTreeWalker(target,NodeFilter.SHOW_TEXT);let node
   while((node=walker.nextNode())){if(node.parentElement?.closest("script,style,svg,textarea,input"))continue;const current=node.nodeValue||"";let record=texts.get(node)
    if(!record){record={source:current,output:current};texts.set(node,record)}else if(current!==record.output)record.source=current
    const m=record.source.match(/^(\s*)([\s\S]*?)(\s*)$/),key=m?m[2].replace(/\s+/g," ").trim():record.source.trim();if(!key)continue
    const output=(m?.[1]||"")+t(key)+(m?.[3]||"");if(current!==output)node.nodeValue=output;record.output=output
   }
   target.querySelectorAll("*").forEach(el=>{for(const name of ["placeholder","title","aria-label","alt"]){if(!el.hasAttribute(name))continue;const current=el.getAttribute(name)||"";let row=attrs.get(el);if(!row){row={};attrs.set(el,row)}if(!row[name])row[name]={source:current,output:current};else if(current!==row[name].output)row[name].source=current;const output=t(row[name].source.trim());if(current!==output)el.setAttribute(name,output);row[name].output=output}})
   observer?.observe(target,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:["placeholder","title","aria-label","alt"]})
  };observer=new MutationObserver(scan);scan();const stop=watch(language,scan,{flush:"post"});el.__localizeCleanup=()=>{observer.disconnect();stop()}
 },unmounted(el){el.__localizeCleanup?.()}
})

const notivue = createNotivue({
  position: "top-right",
  limit: Infinity,
  pauseOnHover: true,
  pauseOnTabChange: true,
  notifications: {
    global: {
      duration: 5000,
    },
  },
})

app.use(router)
app.use(notivue)

app.mount("#app")
