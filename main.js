const { app, BrowserWindow, screen } = require("electron");

app.whenReady().then(() => {
	const win = new BrowserWindow({
		width: 500, 
		height: 450, 
		frame: false, 
		transparent: true,
		hasShadow: false
	});
	win.setAlwaysOnTop(true, "floating");
	win.setVisibleOnAllWorkspaces(true, {visibleOnFullScreen: true });
	win.webContents.setUserAgent(
        	"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36"
    	);
	win.loadFile("index.html");
	//win.webContents.openDevTools({ mode: "detach" });
	win.on("resize", () => {
        	const [width] = win.getSize();
        	if (width < 450) {
            		const { workArea } = screen.getDisplayMatching(win.getBounds());
            		win.setPosition(workArea.x + workArea.width - width, workArea.y );
        	}else{
			win.center();
		}
    	});
});
