
document.addEventListener("DOMContentLoaded", function () {

    const menuButton = document.getElementById("menuToggle");
    const sidebar = document.getElementById("sidebar");

    if (menuButton && sidebar) {

        menuButton.addEventListener("click", function () {

            sidebar.classList.toggle("open");

            const isOpen = sidebar.classList.contains("open");

            menuButton.setAttribute("aria-expanded", isOpen);

        });

    }

});
