const { app, BrowserWindow, screen } = require("electron");

app.whenReady().then(() => {
	const win = new BrowserWindow({
		width: 420, 
		height: 220, 
		frame: false, 
		transparent: true,
		hasShadow: false,
		enableLargerThanScreen: true
	});
	win.setAlwaysOnTop(true, "screen-saver");
	win.setVisibleOnAllWorkspaces(true, {visibleOnFullScreen: true });
	win.webContents.setUserAgent(
        	"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36"
    	);
	win.loadFile("index.html");
	win.on("resize", () => {
        	const [width] = win.getSize();
        	if (width === 320) {
            		const { bounds } = screen.getDisplayMatching(win.getBounds());
            		win.setPosition(bounds.x + bounds.width - width, bounds.y);
        	}
    	});
	//win.webContents.openDevTools({ mode: "detach" });
});
