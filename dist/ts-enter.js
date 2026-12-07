/* The two head lines the design kit asks for, kept in a file because the site's security policy allows
   no inline script: the hero's words wait for their one entrance (motion.js), and the scroll moment
   shows its finished state if its script is late (moments/moments.js). */
document.documentElement.classList.add('m-enter');setTimeout(()=>document.documentElement.classList.add('m-enter-done'),700);
if(document.querySelector('meta[name="page-moment"]')){document.documentElement.classList.add('mo-js');setTimeout(()=>document.documentElement.classList.add('mo-safe'),2500);}
