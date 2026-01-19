(function(){
    const nav = document.querySelector(".appNav");
    if (!nav) return;
  
    const path = window.location.pathname.replace(/\/+$/, "");
    const links = nav.querySelectorAll(".appNav__link");
  
    links.forEach((a) => {
      const href = a.getAttribute("href");
      if (!href) return;
  
      const url = new URL(href, window.location.href);
      const targetPath = url.pathname.replace(/\/+$/, "");
  
      if (targetPath === path) a.classList.add("is-active");
    });
  })();