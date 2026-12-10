const config = {
    type: Phaser.AUTO,
    parent: "juego",
    width: 480,
    height: 270,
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
