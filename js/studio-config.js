/* From.Luve Studio. Data only; no account secrets or arbitrary executable content. */
(function () {
  'use strict';
  const DEFAULTS = {
    content: {
      announce: '♡ With luve, you are heard ♡',
      hero_badge: '♡ Your favorite little happiness', hero_title:'Little things.\nBig feelings.\nMade with luve.',
      hero_description:'Discover thoughtful accessories and playful everyday favorites. A soft little world full of personality, comfort, and joy.',
      hero_primary:'Shop the collection ↗',hero_secondary:'Our little story',hero_micro:'HANDMADE FEELINGS · EVERYDAY JOYS',
      hero_sticker:'lovingly yours', hero_media_caption:'A little world of luve ♡',
      benefit1_title:'Thoughtful',benefit1_body:'Meaningful details',benefit2_title:'Playful',benefit2_body:'Everyday favorites',benefit3_title:'Your happy place',benefit3_body:'A little joy to find',
      featured_kicker:'01 / CHOSEN FOR YOU',featured_title:'A little collection to love.',featured_description:'Meet a few favorites from our original bracelet collection.',
      featured_badge:'♡ The edit',featured_lead_kicker:'FEATURED PIECE / 01',featured_lead_prefix:'Meet',featured_lead_body:'Thoughtful little details, made to stay close.',featured_cta:'Explore ↗',
      categories_kicker:'02 / FIND YOUR FAVORITES',categories_title:'Pick your kind of happy.',categories_description:'Three little worlds, one From.Luve feeling.',
      category_bracelet:'Handmade little reminders',category_keychain:'Everyday little companions',category_sticker:'Color for ordinary days',
      spotlight_kicker:'03 / THE STORIES WE WEAR',spotlight_title:'More than\njust a little\naccessory.',spotlight_description:'Every piece carries a feeling. Meet the bracelet stories and find one that speaks to you.',spotlight_cta:'Discover the story ↗',spotlight_caption:'✿ The little details matter',
      journey_kicker:'04 / SIMPLE AND SWEET',journey_title:'Your little shopping journey.',journey_description:'Just three thoughtful steps to find your favorites.',
      step1_title:'Find your favorite',step1_desc:'Explore the pieces, colors, and stories.',step2_title:'Make it yours',step2_desc:'Choose your option and save it in your bag.',step3_title:'Send your order',step3_desc:'Review your bag and message From.Luve on WhatsApp.',
      catalog_kicker:'OUR LITTLE SHOP',catalog_title:'Find your little happy.',catalog_description:'A curated selection of bracelets, keychains, and stickers.',
      product_add:'＋ Add to Bag',product_soldout:'Sold out',product_option:'Option',product_quantity:'Quantity',product_materials:'Materials & care',product_included:"What's included",product_story:'Behind the piece',product_recommended_kicker:'YOU MIGHT LOVE',product_recommended_title:'A little more to explore.',product_recommended_desc:'More playful finds from the collection.',
      cart_kicker:'YOUR LITTLE BAG',cart_title:'Your favorites, all together.',cart_description:'Review your pieces before continuing to WhatsApp.',cart_items_title:'Your picks ♡',cart_note_label:'Note for From.Luve',cart_checkout:'Continue to WhatsApp ↗',cart_empty_title:'Just a little empty ♡',cart_empty_desc:'Let’s find something cute for your bag.',
      about_kicker:'HELLO FROM.LUVE',about_title:'A little brand, a lot of heart.',about_description:'Here for the little things that make every day sweeter.',about_section_kicker:'OUR LITTLE WORLD',about_heading:'Made to bring a little joy.',about_paragraph1:'From.Luve is a soft and playful accessories brand built around everyday moments. From bracelets to keychains and stickers, each collection has its own character and feeling.',about_paragraph2:'We believe small things can carry meaningful stories.',
      faq_kicker:'A LITTLE HELP',faq_title:'Questions? We got you.',faq_description:'A few answers for a smooth shopping experience.',
      contact_kicker:'SAY HELLO',contact_title:"Let's keep in touch.",contact_description:'Questions or ideas? Find us on social media.',contact_social_title:'Come say hi ♡',contact_social_desc:'Follow our little world for new collections and updates.',contact_message_title:'A little message',contact_message_desc:'Have a question about a product? Chat directly with From.Luve.',
      "brand_story_title": "A LITTLE WORLD FULL OF COLOR",
      "brand_story_paragraph1": "Luve was created with the belief that happiness doesn't always come from big things. Sometimes, it's found in a little accessory, a kind reminder, or a moment of being gentle with yourself.",
      "brand_story_paragraph2": "Through our cute and colorful keychains, bracelets, and stickers, we aim to make mental health awareness feel more approachable and bring messages of self love, comfort, and positivity into everyday life.",
      footer_description:'Little accessories with their own little stories. Made for everyday moments worth keeping.',footer_explore:'Explore',footer_help:'Help',footer_social:'Find us online ♡',footer_copyright:'From.Luve. With luve, you are heard.',footer_signature:'Made with love ♡',
      search_placeholder:'Find a little favorite...',search_button:'Search',nav_home:'Home',nav_shop:'Shop',nav_about:'Our Story',nav_faq:'FAQ',nav_contact:'Contact',cart_sticky:'♡ Your Little Bag'
    },
    appearance: {
      pink:'#F5ACCC',accent:'#E77ABB',soft:'#FBD6E6',blue:'#C7EBF9',green:'#D1D193',yellow:'#FFE9A8',ink:'#4A2B45',cream:'#fff9fc',
      fontBody:'Workear',fontHeading:'BubbleGum',customBodyFontUrl:'',customHeadingFontUrl:'',fontSize:15,headingScale:1,container:1180,gutter:48,sectionSpace:90,cardRadius:24,buttonRadius:999,
      logoWidth:120,shadow:40,productGap:18,heroImageRadius:32,headerHeight:76
    },
    layout: {
      sections:[{id:'featured',enabled:true},{id:'categories',enabled:true},{id:'spotlight',enabled:true},{id:'journey',enabled:true}],
      sectionStyles:{},mediaMeta:{},pageSections:{catalog:[],product:[],cart:[],about:[],faq:[],contact:[]},navLinks:[],
      announcement:true,stickyHeader:true,mobileStickyBag:true,showBenefits:true,showHeroSticker:true,showHeroCaption:true,
      featuredCount:4,relatedCount:4,showCategoryLabels:true,showBreadcrumbs:true,showFooterSocial:true
    },
    media:{featuredProduct:'',spotlightProduct:'',aboutProduct:'',categoryBracelet:'',categoryKeychain:'',categorySticker:'',spotlightImage:'',aboutImage:''},
    commerce:{priceRequest:'Price on request',cartNotice:'Shipping and final total are confirmed with From.Luve.',waGreeting:'Halo From.Luve! Aku ingin pesan ♡',waClosing:'Mohon konfirmasi pesanan dan total akhirnya.',notePlaceholder:'Anything you would like us to know?',defaultSort:'featured'},
    seo:{siteTitle:'From.Luve',defaultDescription:'Discover colorful bracelets, cute keychains and stickers from From.Luve. Little accessories with messages of self-love, comfort and positivity for everyday joy.',homeTitle:'Handmade Bracelets, Keychains & Stickers',catalogTitle:'Shop Bracelets, Keychains & Stickers',productTitle:'Handmade Accessories & Gifts',aboutTitle:'Our Story',faqTitle:'FAQs',contactTitle:'Contact From.Luve',cartTitle:'Your Bag'}
  };
  const safeKeys = new Set(['content','appearance','layout','media','commerce','seo']);
  const clone=o=>JSON.parse(JSON.stringify(o));
  function normalize(raw){
    const base=clone(DEFAULTS);if(!raw||typeof raw!=='object'||Array.isArray(raw))return base;
    for(const group of safeKeys){const source=raw[group];if(!source||typeof source!=='object'||Array.isArray(source))continue;
      for(const key of Object.keys(base[group])){
        if(!Object.hasOwn(source,key))continue;
        const val=source[key], original=base[group][key];
        if(group==='layout'&&key==='sections'){
          if(Array.isArray(val)){
            const available=original.map(x=>x.id), entries=val.filter(x=>x&&typeof x.id==='string'&&(available.includes(x.id)||/^custom-[a-z0-9-]{4,40}$/.test(x.id))&&typeof x.enabled==='boolean').slice(0,18).map(x=>{
              if(available.includes(x.id))return {id:x.id,enabled:x.enabled};
              return {id:x.id,enabled:x.enabled,...(available.includes(x.source)?{source:x.source}:{}),type:['text','photo','cta'].includes(x.type)?x.type:'text',title:String(x.title||'New collection').slice(0,160),body:String(x.body||'').slice(0,800),buttonText:String(x.buttonText||'').slice(0,80),buttonUrl:String(x.buttonUrl||'catalog.html').slice(0,300),image:String(x.image||'').slice(0,1200),background:/^#[0-9a-f]{6}$/i.test(x.background||'')?x.background:'#FBD6E6'};
            });
            const unique=new Set; base.layout.sections=[...entries,...original.filter(x=>!entries.some(v=>v.id===x.id))].filter(x=>!unique.has(x.id)&&unique.add(x.id)).map(x=>available.includes(x.id)?{id:x.id,enabled:!!x.enabled}:{...x,enabled:!!x.enabled});
          }
        }else if(group==='layout'&&key==='sectionStyles'&&val&&typeof val==='object'&&!Array.isArray(val)){
          const palette=['#E77ABB','#F5ACCC','#D1D193','#C7EBF9','#4A2B45','#FBD6E6','#FFE9A8','#FFFFFF','linear-gradient(135deg,#FBD6E6 0%,#F5ACCC 100%)','linear-gradient(135deg,#C7EBF9 0%,#FFFFFF 100%)','linear-gradient(135deg,#FFE9A8 0%,#FBD6E6 100%)','linear-gradient(135deg,#D1D193 0%,#FFFFFF 100%)'];
          for(const [id,style] of Object.entries(val).slice(0,120)){
            if(!/^(index|catalog|product|cart|about|faq|contact)\/(hero|featured|categories|spotlight|journey|brand-story|custom-[a-z0-9-]{4,40}|site-[a-z0-9-]{4,50})$/.test(id)||!style||typeof style!=='object')continue;
            base.layout.sectionStyles[id]={desktop:['compact','comfortable','spacious'].includes(style.desktop)?style.desktop:'comfortable',mobile:['compact','comfortable','spacious'].includes(style.mobile)?style.mobile:'comfortable',background:palette.find(value=>value.toLowerCase()===String(style.background).toLowerCase())||'',hideDesktop:style.hideDesktop===true,hideMobile:style.hideMobile===true};
          }
        }else if(group==='layout'&&key==='mediaMeta'&&val&&typeof val==='object'){
          for(const id of ['spotlightImage','aboutImage']){const m=val[id];if(m&&typeof m==='object')base.layout.mediaMeta[id]={alt:String(m.alt||'').slice(0,180),fit:m.fit==='cover'?'cover':'contain',position:['center','top','bottom','left','right'].includes(m.position)?m.position:'center'};}
        }else if(group==='layout'&&key==='pageSections'&&val&&typeof val==='object'&&!Array.isArray(val)){
          const pages=Object.keys(original);
          for(const page of pages){
            if(!Array.isArray(val[page]))continue;
            const seen=new Set();
            base.layout.pageSections[page]=val[page].filter(x=>x&&typeof x==='object'&&typeof x.id==='string'&&/^site-[a-z0-9-]{4,50}$/.test(x.id)&&!seen.has(x.id)&&seen.add(x.id)).slice(0,12).map(x=>({
              id:x.id,enabled:x.enabled!==false,type:['text','photo','cta'].includes(x.type)?x.type:'text',
              title:String(x.title||'New section').slice(0,160),body:String(x.body||'').slice(0,1200),
              buttonText:String(x.buttonText||'').slice(0,80),
              buttonUrl:(x.buttonUrl&&/^(?:https?:\/\/|[a-z0-9][a-z0-9./?=&_#-]*)$/i.test(x.buttonUrl))?String(x.buttonUrl).slice(0,300):'catalog.html',
              image:(x.image&&/^(?:https?:\/\/|assets\/)/i.test(x.image))?String(x.image).slice(0,1200):'',
              background:/^#[0-9a-f]{6}$/i.test(x.background||'')?x.background:'#FBD6E6'
            }));
          }
        }else if(group==='layout'&&key==='navLinks'&&Array.isArray(val)){
          const unique=new Set();base.layout.navLinks=val.filter(x=>x&&typeof x==='object'&&typeof x.label==='string'&&typeof x.href==='string')
          .map(x=>({label:x.label.trim().slice(0,35),href:x.href.trim().slice(0,150)}))
          .filter(x=>x.label&&/^(?:journal-v6\.html|page-v6\.html\?slug=[a-z0-9]+(?:-[a-z0-9]+)*|(?:index|catalog|about|faq|contact)\.html)$/.test(x.href)&&!unique.has(x.href)&&unique.add(x.href)).slice(0,8);
        }else if(typeof original==='string'&&typeof val==='string')base[group][key]=val.slice(0,group==='content'?1400:group==='media'?1200:300);
        else if(typeof original==='number'&&typeof val==='number'&&Number.isFinite(val))base[group][key]=val;
        else if(typeof original==='boolean'&&typeof val==='boolean')base[group][key]=val;
      }
    }
    return base;
  }
  function parse(json){try{return normalize(typeof json==='string'?JSON.parse(json):json)}catch{return clone(DEFAULTS)}}
  const draftKey='fromluve:studio:draft:v1';
  function current(){const param=new URLSearchParams(location.search);let raw=window.LUVE?.studio_config;
    if(param.get('studio_preview')==='1'){try{raw=localStorage.getItem(draftKey)||raw}catch{}}
    return parse(raw);
  }
  window.LUVE_STUDIO={DEFAULTS,normalize,parse,current,clone,draftKey};
})();

