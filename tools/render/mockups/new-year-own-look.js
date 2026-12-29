(()=>{const st=document.createElement('style');st.textContent=`
.event-page .shop-card{background:linear-gradient(180deg,#713BB5,#7842B8 21%,#8A4BBB 47%,#9754BE 64%,#A95FC3)!important}
.event-page .shop-card.day{background:linear-gradient(180deg,#FF9C11 34%,#FFA41C 48%,#FFAD2E 60%,#FFB63E 74%,#FFC452)!important}
.event-page .shop-card .shop-price{background:#FBE6FF!important;box-shadow:none!important;backdrop-filter:none!important;color:#6E3E70!important;text-shadow:none!important}
.event-page .shop-card.day .shop-price{background:#FFF5E1!important}
.event-page .wish-milestones::after{background:#7E312E!important}
.event-page .rates-i{border-color:#fff!important;color:#fff!important}`;document.head.append(st);
const mark=()=>document.querySelectorAll('.event-page .shop-card').forEach(c=>{if(/Daily/.test(c.textContent))c.classList.add('day')});mark();return 1})()
