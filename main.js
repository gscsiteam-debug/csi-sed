const{app,BrowserWindow}=require('electron');app.whenReady().then(()=>new BrowserWindow({width:1100,height:800,autoHideMenuBar:true}).loadFile('www/index.html'))
