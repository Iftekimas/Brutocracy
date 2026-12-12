const config = {
    type: Phaser.AUTO,
    parent: "juego",
    width: anchoParaVentana(),
    height: ALTO_BASE,
    backgroundColor: "#1A1614",
    pixelArt: true,
    roundPixels: true,
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },
    input: {
        activePointers: 2
    },
    scene: [Carga, Menu, Escritorio, Diario, Final, Pausa]
};

const juego = new Phaser.Game(config);

function reajustarPantalla() {
    const ancho = anchoParaVentana();
    if (ancho !== juego.scale.width) {
        juego.scale.setGameSize(ancho, ALTO_BASE);
    }
    juego.scale.getParentBounds();
    juego.scale.refresh();
}

function reajustarVariasVeces() {
    reajustarPantalla();
    setTimeout(reajustarPantalla, 150);
    setTimeout(reajustarPantalla, 600);
    setTimeout(reajustarPantalla, 1500);
}

window.addEventListener("resize", reajustarVariasVeces);
window.addEventListener("orientationchange", reajustarVariasVeces);
if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", reajustarVariasVeces);
}
juego.events.once("ready", reajustarVariasVeces);
