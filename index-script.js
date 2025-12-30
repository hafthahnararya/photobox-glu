const img = document.querySelector(".banner img");

img.addEventListener("click", () => {
  img.classList.remove("spin");
  void img.offsetWidth; // force reflow
  img.classList.add("spin");
});

document.querySelectorAll(".frame").forEach(frameLink => {
  frameLink.addEventListener("click", (e) => {
    e.preventDefault(); // IMPORTANT

    const selectedFrame = frameLink.dataset.frame;

    // save selected frame for next page
    sessionStorage.setItem("selectedFrame", selectedFrame);

    // go to photobox page
    window.location.href = frameLink.href;
  });
});

