document.querySelector('#imageInput').addEventListener('change', update);
var AX=document.querySelector('#ax'), AY=document.querySelector('#ay');
var BX=document.querySelector('#bx'), BY=document.querySelector('#by');
var CX=document.querySelector('#cx'), CY=document.querySelector('#cy');
AX.value=650, AY.value=-400, BX.value=-500, BY.value=1200, CX.value=1500, CY.value=1200;
var ax, ay, bx, by, cx, cy, a2, b2, c2;
var w1=4096, h1=4096;
var saveURL='';
initFromValue();

function dis(x0, y0, x1, y1){
	var dx=x1-x0, dy=y1-y0;
	return dx*dx+dy*dy;
}

function initFromValue(){ // init the values from AX.value, AY.value, etc.
	ax=Number(AX.value), ay=Number(AY.value);
	bx=Number(BX.value), by=Number(BY.value);
	cx=Number(CX.value), cy=Number(CY.value);
	a2=dis(bx, by, cx, cy), b2=dis(cx, cy, ax, ay), c2=dis(ax, ay, bx, by);
}

function area(x0, y0, x1, y1, x2, y2){
	return (x0*y1+x1*y2+x2*y0-x1*y0-x2*y1-x0*y2)/2;
}

function f(x, y){
	var areaA=area(x, y, bx, by, cx, cy);
	var areaB=area(x, y, cx, cy, ax, ay);
	var areaC=area(x, y, ax, ay, bx, by);
	areaA=a2/areaA, areaB=b2/areaB, areaC=c2/areaC;
	return [Math.round((ax*areaA+bx*areaB+cx*areaC)/(areaA+areaB+areaC)),
	Math.round((ay*areaA+by*areaB+cy*areaC)/(areaA+areaB+areaC))];
}

function inversion(){
	var cv0=document.querySelector('#original'), ct0=cv0.getContext('2d');
	var cv1=document.querySelector('#inversion'), ct1=cv1.getContext('2d');
	var w0=cv0.width, h0=cv0.height;
	cv1.width=w1, cv1.height=h1;
	var origin=ct0.getImageData(0, 0, cv0.width, cv0.height), inv=[];
	for(var i=0; i<w1*h1*4; ++i)inv.push(0);
	for(var i=0; i<h1; ++i)for(var j=0; j<w1; ++j){
		var ret=f(i-1024, j-1024);
		if(ret.length==0)continue;
		x0=ret[0], y0=ret[1];
		if(0<=x0&&x0<h0&&0<=y0&&y0<w0)for(var k=0; k<4; ++k)inv[4*(i*w1+j)+k]=origin.data[4*(x0*w0+y0)+k];
	}
	var inverse=ct1.getImageData(0, 0, cv1.width, cv1.height);
	for(var i=0; i<inv.length; ++i)inverse.data[i]=inv[i];
	ct1.putImageData(inverse, 0, 0);
	document.querySelector('#text1').innerHTML='反演皮計算完成（在網頁的最下面）！';
	document.querySelector('#button1').innerHTML='<input type="button" value="下載反演皮" onclick="download()">';
	saveURL=cv1.toDataURL('image/png');
}

function update(evt){
	const file=evt.target.files[0];
	if(!file)return;
	const img=new Image();
	img.onload=function(){
		var canvas=document.querySelector('#original'), ctx=canvas.getContext('2d');
		canvas.height=img.height, canvas.width=img.width;
		ctx.drawImage(img, 0, 0);
		upd();
	};
	const reader=new FileReader();
	reader.onload=function(evt){img.src=evt.target.result;};
	reader.readAsDataURL(file);
}

function upd(){
	initFromValue();
	var cv0=document.querySelector('#original'), ct0=cv0.getContext('2d');
	var cv1=document.querySelector('#circle'), ct1=cv1.getContext('2d');
	cv1.width=cv0.width, cv1.height=cv0.height;
	var origin=ct0.getImageData(0, 0, cv0.width, cv0.height);
	ct1.putImageData(origin, 0, 0);
	ct1.beginPath();
	ct1.moveTo(ax, ay);
	ct1.lineTo(bx, by);
	ct1.lineTo(cx, cy);
	ct1.lineTo(ax, ay);
	ct1.strokeStyle='red', ct1.stroke();
}

function inverse(){
	document.querySelector('#text1').innerHTML='正在計算反演皮...';
	setTimeout(function(){
		inversion();
	}, 0);
}

function download(){
	var link=document.createElement('a');
	link.href=saveURL, link.download='inversion.png';
	document.body.appendChild(link), link.click(), document.body.removeChild(link);
}

document.onkeydown=function(e){
	e=window.event||e;
	var k=e.keyCode;
	if(k==13||k==108)upd();
}
