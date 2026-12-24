const banner = (team, who, right) => '<div class="banner"><span class="lights"></span><h1>'+(team?'<span class="stone '+team+'"></span>':'')+who+'</h1><div class="banner-side">'+(right||'')+'<button class="on-dark">Full screen</button></div></div>';
const howto = (t) => '<div class="howto"><b>How to play:</b><span>'+t+'</span></div>';
const img = (k, extra) => '<div class="photo" style="background-image:url(img/'+k+'.jpg);'+(extra||'')+'"></div>';
