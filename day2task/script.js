function changeColor() {
    let colors = [
        "red",
        "blue",
        "green",
        "yellow",
        "pink",
        "orange",
        "purple"
    ];
    let randomColor = Math.floor(Math.random() * colors.length);
    document.body.style.backgroundColor = colors[randomColor];

}