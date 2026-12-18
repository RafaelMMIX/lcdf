// Message de bienvenue, une seule fois par visite
(function () {
  var d = document.getElementById("bienvenue");
  if (!d || !d.showModal) return;
  var vu = false;
  try {
    vu = sessionStorage.getItem("bienvenue") === "vu";
  } catch (e) {}
  if (vu || (location.hash.replace(/^#\/?/, "").split("/")[0] && location.hash.indexOf("accueil") < 0)) return;
  function fermer() {
    d.close();
  }
  d.addEventListener("close", function () {
    try {
      sessionStorage.setItem("bienvenue", "vu");
    } catch (e) {}
  });
  d.querySelector(".bv-x").onclick = fermer;
  d.querySelector(".bv-ok").onclick = fermer;
  [].forEach.call(d.querySelectorAll('a[href^="#"]'), function (a) {
    a.addEventListener("click", fermer);
  });
  d.addEventListener("click", function (e) {
    if (e.target === d) fermer();
  });
  d.showModal();
})();
