// Original screen-print illustrations, drawn in a shared Berkeley landscape.
function poster(id){
 const palettes=[['#aacbd6','#f9da92','#bb4d39'],['#ffbdbe','#a9c9cf','#456c71'],['#fbd481','#9cbfc6','#a94835'],['#ffc5af','#a5ba91','#416f5b'],['#aed0df','#ffd58b','#b94433'],['#ffb7c3','#f7d199','#b54432']];
 const [sky,land,ink]=palettes[id];
 const tower='<path d="M193 226l5-150 8-12 8 12 5 150z" fill="#f9e6ac"/><path d="M198 76l8-27 8 27zm8 11h4v111h-4z" fill="'+ink+'"/><circle cx="206" cy="83" r="4" fill="'+ink+'"/>';
 const tree=x=>'<path d="M'+x+' 240v-82" stroke="#543c30" stroke-width="5"/><ellipse cx="'+x+'" cy="154" rx="25" ry="40" fill="'+ink+'"/>';
 const hills='<path d="M0 195Q75 110 150 156T310 140T430 162V280H0" fill="'+land+'"/><path d="M0 222q84-70 175-32t225-15v105H0" fill="'+ink+'"/>';
 const water='<path d="M0 212q99-22 191 0t209-10v78H0" fill="'+sky+'"/>'+Array.from({length:12},(_,i)=>'<path d="M'+(i*53%370)+' '+(218+i*13%52)+'q12-3 26 0" fill="none" stroke="'+ink+'"/>').join('');
 const shops='<path d="M57 240V148h120v92m10 0V127h152v113" fill="#ffebbb"/><path d="M50 145h135v14H50zm132-24h162v14H182z" fill="'+ink+'"/>'+[68,108,148,203,245,287].map(x=>'<path d="M'+x+' 228v-49h23v49" fill="'+ink+'"/>').join('')+'<path d="M192 148h142l12 25H180z" fill="'+sky+'"/>';
 return '<svg class="poster" aria-hidden="true" viewBox="0 0 400 280" preserveAspectRatio="xMidYMid slice"><rect width="400" height="280" fill="'+sky+'"/><circle cx="294" cy="78" r="38" fill="#fff0bd"/>'+hills+(id===0?tower+tree(130):id<=2?water:id===3?[65,117,192,280,337].map(tree).join(''):shops)+'<path d="M38 68q9-5 16 1 6-7 15-6m30 19q7-4 12 1 4-6 10-5" fill="none" stroke="#614736" stroke-width="2"/></svg>'
}
