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
    scene: [Carga, Menu, Escritorio, Diario]
};

const juego = new Phaser.Game(config);

window.addEventListener("resize", () => {
    const ancho = anchoParaVentana();
    if (ancho !== juego.scale.width) {
        juego.scale.setGameSize(ancho, ALTO_BASE);
    }
});
