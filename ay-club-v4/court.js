/* The plate stays visible throughout. Only the people and their shadows are revealed.
   Coordinates refer to each source photo, irrespective of the displayed crop. */
(() => {
  const silhouettes = {
    outdoor: [
      'M660 31 Q664 18 679 23 Q701 40 714 99 L721 126 728 127 735 141 737 164 741 182 726 179 685 216 Q656 244 642 243 L623 238 615 275 629 334 655 413 654 431 633 520 649 534 656 549 639 558 589 560 585 544 590 526 597 522 612 451 618 423 596 397 569 366 543 407 529 409 489 448 446 499 432 525 410 548 392 538 383 525 397 506 421 494 455 432 480 411 496 385 516 346 529 319 544 277 555 210 539 202 537 190 561 175 579 178 592 173 583 148 584 126 Q590 105 614 111 Q636 115 632 145 L623 171 643 186 660 203 701 174 706 154 704 144 711 128 688 101 Q663 65 660 31Z',
      'M172 627 299 590 370 564 391 564 394 571 367 589 333 608 290 627Z',
      'M301 627 378 602 427 595 531 566 584 554 615 554 594 568 508 588 407 627Z'
    ],
    // Tight source-space outlines include the openings between arms, legs and glass rails.
    indoor: [
      'M47.3 705.7 Q45.8 697.7 52.9 697 C57.1 696.4 60.5 700.4 60.3 704.3 L61 707.5 C72.5 710.3 69.1 720.8 69.2 730 L69.3 737.6 71.1 744.7 70.8 752.5 73 762.3 C73.7 765.3 78.3 767 80.4 770.8 L85 781.3 88.7 783.6 91.6 786.9 81.3 794.1 Q78.3 796 75.9 794.1 L79.2 791 80.1 784.1 Q73.6 778.6 71.6 773.7 L62.1 764.5 60.1 768 53.5 767.2 L54.2 773.5 C57.3 780 55.4 785.6 55.3 791.6 L57.8 796.7 56.9 798.2 C52.2 799.8 43.7 801.6 40.8 800.1 Q39.5 798 45.7 797 L49.8 789.8 48.5 777.4 46.4 770.6 47.5 765.3 C40.2 761.7 44.3 755 50.3 752.9 L52.3 746 52.2 727.4 Q46.7 731.3 46.1 723.1 L45.3 716.8 46.4 714.4 Q45.5 711.7 48.1 710 L46.8 708.7 49 705.9Z M50.1 711 L49 714.6 51.6 719.9 55.6 713.9Z M50.3 755.2 Q45.9 758.3 47.7 762.5Z',
      'M226.7 645.9 Q222.2 635.9 229.6 635.2 Q236 635.2 235.3 640.4 L235.8 643.8 231.7 646.6 234.7 654 235.6 658.3 235.3 666.5 243 673.6 C248.8 673.3 254.6 678.3 250.7 682 Q248 684.4 244.1 680 L240.6 675.6 235.1 671 235.1 674.6 237.2 677.8 236.9 682.5 C242.1 683.8 239.9 690.3 241.6 695 L246 707.1 251.2 708.3 Q249.2 712.2 242.5 712.2 L242.5 708.3 C242.8 703.5 235.7 699.4 236 693.3 L235.4 688.9 230 685.3 227.3 691.3 C222.1 695 219.4 700.6 216.2 706.4 L217.6 709.8 221.9 711 Q221.8 713.7 211.2 711.2 L211.3 706.9 C216.2 697.2 216.6 695.3 220.5 691.6 L223.8 685.1 221.5 673.3 222.4 669.2 C222 657.1 219.7 650.2 226.7 645.9Z M244.2 675.5 C243.6 677.9 249 683.8 250.5 680.1 Q251.4 676.7 244.2 675.5Z',
      'M256.3 766.3 Q259.5 754.1 267 756.8 C274.6 758.3 272.2 765.9 268 769.9 L265.9 774.3 241.9 793.1 235.2 795.7 234.7 802.8 234.5 812.3 225.4 815.9 219.6 815.5 219.3 801.4 223.8 794.4 C224.5 789.3 232.4 780.2 236 775.5 Q245.1 763.4 256.3 766.3Z M244.1 798.6 249.5 795.9 255.2 806.6 258.2 811.6 C264 818.9 261 828 263.3 836.9 L266.9 839.2 276.6 843.4 277.2 845 260.3 848.2 Q257 847 257.2 839.1 L257.7 834.6 Q253.9 826.3 254.2 818.7 L251.6 815.5 244.5 815Z M256.6 795.1 265.5 787.2 273.6 806.8 277.4 811.7 281.3 813.9 Q285 811.8 289.8 816.3 L289.8 826.1 Q286 826.7 284.1 821 L279.8 816.8 270.1 813.1 269.9 808.4 259.6 799.7Z',
      'M389.2 542 C388.1 533 395 531.8 394.2 537.4 L393.9 542 Q401.2 544 400.6 554.4 L398 555 398.6 566 398.2 578.2 399.4 585.6 395.3 588.3 391.2 587.9 396 585.1 395 578.2 393.4 567.5 390.9 572.4 391.6 579.6 394.1 583.2 390.8 584.2 386.7 574.5 386.3 567.6 387 555.2 384.8 554.7 Q384.7 545.1 389.2 542Z',
      'M417 560 416.5 558.1 Q418 556.5 421 558.2Z M411.1 575.4 Q409.3 570 416.6 565.5 L418.1 563.1 420.7 562.4 423 566.4 Q430.5 568.7 429.5 575.8 L426.1 576.2 426.7 590.2 410.3 590.2 413.8 576.4Z M419.8 592.2 422.3 592.2 423.6 606.5 420.7 606.6Z',
      'M478.6 511.8 Q476.9 506.5 480.8 506.6 Q484.3 507 481.8 511.8 L485.6 513 490.9 513.4 490.4 514.5 485 515.3 485.1 524.3 478.2 524.2 478.6 515.4 470.4 515.3 470.3 513.9 475.1 512.8Z',
      'M777 506 Q775.5 500 778.5 500 Q781 500 780 506 L783 507 Q787 510 785.4 517 L783.3 520 783.3 537.7 780.5 537.7 780.2 528 779 526.4 777.8 537.5 774.5 537.5 773.7 520.4 771.2 519 Q769 508 775 506.5Z',
      'M859.2 541 Q858.5 533.3 861.7 533 Q865.1 533.2 863.6 541 C868.5 542.5 870 546 870.1 553.5 L868.2 554.7 867.3 547 867 553.8 868 562 866.5 568.9 869.9 581.4 869.3 584.5 863 584.5 863.7 582.7 867 582.3 862.3 569 861 569 861.8 584.3 857.4 584.3 857.4 583 859 582.3 855.8 562.5 856.9 550.2 855.8 554.9 854.3 554.4 Q854 543 859.2 541Z',
      'M923 559 Q920 555 923.6 552.5 Q927.7 549 928.6 557 L928 558 932.5 562 Q935 565 933 570 L934.4 575 Q934.4 580.5 930.4 587.3 L935 602.2 931.5 605.6 929 605.5 932 602 927.3 593 926 595 926.5 604 921.4 605.7 921 604.3 924 603 920 589 Q919.4 585 923.7 581 L921.6 576 917.5 577.3 918.3 575.5 924.9 572 925 570 919.3 568 Q917.7 564 923 559Z',
      'M688.1 645 C684.8 636 690.2 633.3 694.1 636.1 Q698 638 692.7 646 Q697 649 697.2 658 L699.4 670 706 677.3 705.5 679.3 702 678 697 672.4 703 683 Q709 689 706.1 691.3 L705.3 701 707.4 704.7 711.2 705.8 711 707.8 702.8 707.9 701.8 702.2 700 697.1 700.5 688 691 683.4 688.4 687.5 687.2 692.9 679.8 701.5 680.3 703 685 704.3 684.8 705.8 676.1 705 678.2 695 Q679 692 684.5 688 L683.9 680 681.1 674 682.5 661 C680.7 657.7 678.5 648.8 688.1 645Z',
      'M672.4 722.6 C670 716.5 670.6 707.9 677.5 707.8 C683 707.8 685 711.1 685 716.6 L683.5 720.6 680.5 722.4 680.3 725 Q685.1 726.4 686.8 730.3 L688.2 743.7 689 748.9 690.6 765 691.6 770.3 692.6 775 Q698.9 775.5 700.4 781.3 C701 791.4 688 789.8 688.2 779.2 L690.2 775 689.8 773 686.7 771 687 766 683 752.4 685.8 776.1 686.5 784.6 685.6 787.4 Q689 797 687.3 805.5 L687.7 815.6 Q689 818.1 694.4 818.1 L694.8 822.4 682 824.6 680.7 822.4 681.2 815.9 681.5 809.6 Q678 801 680.9 791 L679.7 787.7 676 786 674.8 780.5 672.8 779.3 673 786 671 791.3 671.1 806.2 672.2 813.5 Q680.9 817.4 671.3 821.6 L666.1 821.5 666.5 813.3 Q662.6 797.3 665.4 786.8 L662 785.7 661.4 771 659.5 767.6 658 758 652 747.2 652 744.2 654.4 739.7 Q659 724 665.3 724.2Z M660.9 742.8 657.2 746.7 660.6 755Z M685.8 766 687.8 766 683.7 754.7Z',
      'M990.8 726.5 Q981.2 727.7 982.5 717 Q982.2 714 986.6 711.6 Q993.5 708.8 995 719.8 C1009 722.3 1011.5 729.3 1018.6 746.4 Q1022 751.9 1016 756.9 L1007.3 769.4 1010.5 778.3 1013.1 790 1015.9 793.3 1015.3 796.4 1009.6 796.8 Q1004.4 802.6 997.2 800 L997.7 797.8 1000.8 795.9 993 794.8 990.6 792.1 998.5 791.4 1000.4 787.8 997.8 775 Q991.4 768.2 994.7 760.4 L991.5 759.4 992.1 756.4 995.8 752.4 999.7 744.2 Q990.9 733.4 990.8 726.5Z M1005 782 1004.5 791 1008.5 792.4 1008.8 787.7Z',
      'M967.7 789.1 Q969.4 786 972.5 788 Q974.6 790.5 970.8 791.5 Q967.5 792 967.7 789.1Z',
      'M960.6 941 Q960 918 965 914.2 L977.6 907 976 900 C969.8 895.5 973.8 881.6 982.9 882 C993 882.1 995.8 894.3 990 901 L989.8 905.7 1003.8 911.5 Q1012 914.5 1014.4 941Z',
      'M1086 646 Q1084 645 1086.3 642 L1087 637.5 1089.7 638 1090 644 Q1096 644.4 1098 648 L1097 651.5 Q1103 656 1103 660 Q1102 666 1096 665 L1097 676 1100 677 1098.5 690 1097 698 Q1101 708 1097 717 L1097 726 Q1101 729 1102.6 734.2 Q1105 735 1100 738.5 Q1096 740 1094.3 735 L1089 735 1089 729 1092 729.5 1090 721 1091 715 1093 709 1091 698 1092 687 1090 683 1090 705 1085 705 1083 703 Q1082 695 1085.7 685 L1085 677 1081 675 1085.5 664Z',
      'M1273.3 630 Q1266 620 1275.5 618.3 Q1281 619 1280 629 L1282 633 Q1291 636 1291.3 642 L1291 649 1289.7 656.6 1279.5 650.7 L1270.5 645 Q1269.6 637 1273.3 630 Z M1275 653.3 L1289.4 662 1288.2 670.3 1286 671 Q1290 678 1289.5 684 L1294.2 688 Q1296.3 690 1288.5 691.8 L1285.5 691.2 1287.5 687.3 1283.5 687 1280 684 1274 687 1271 685.4 1275.5 683.3 1279.1 683 1281.3 684.2 1284 683 1284.9 679.7 1281 672.4 Q1278.7 676.3 1270 677.8 L1275.7 670.2Z',
      'M1320.2 565.2 Q1316 563.5 1318.3 558 Q1321 554 1325.3 557.2 L1326 563.3 1325 564.7 Q1330.5 564 1331 574.8 Q1335.4 577.5 1329.3 582.3 L1329 591.8 1315 591.8 1316.4 582 1312.6 580.7 Q1311.5 579.6 1314.4 575.8 L1316.2 575.3 1318.6 568Z M1316 594.5 L1321.7 594.5 1322 608 1318 608 1318 602Z M1323.4 594.5 L1328.2 594.5 1329 600 1328 608 1325 608Z M1316.2 612.1 L1321.1 612 1319.3 615.4 1315 615.5Z M1328.4 612 1330.9 612 1330 614 1332.3 617.5 1327.1 616Z',
      'M1358.1 619.7 Q1355.6 617 1358.4 612.5 Q1360.3 610.4 1364.4 613 L1365.1 619 Q1371 621 1370.4 628.6 L1373.2 639.7 1373 644 1370 646.1 1366 656.4 1370.3 672.9 1372.2 674.6 Q1371.8 677 1366.4 676.9 L1366.4 672.2 1361.3 658.1 1362 651.2 1359 661.5 1353.8 677.4 Q1351 679.9 1347 676.4 L1347.4 675.7 1350.6 675.6 1352.7 657.8 1356.4 645 1359.1 641 1353.6 644.9 1349 648.2 1346.3 647.1 1348.5 644.3 1356.7 637.4 1360 633.9 1356.7 633 Q1356 624 1358.1 619.7Z',
      'M1546 719.7 Q1543.3 715.3 1547.4 710.4 Q1551 706 1555.6 710 Q1557.5 712 1555 719.4 Q1564.6 722.7 1566.3 729 L1570.3 736.4 Q1571.6 740 1564.6 750.3 L1566 754.5 1558.5 754.8 1558.2 760.4 Q1554.5 765.7 1549.5 770.5 Q1555.4 775.1 1554.8 786.4 L1556.5 790.6 Q1562 796 1550 799.7 L1543.4 798.6 Q1540.4 797.6 1543.5 795.9 L1550.2 794.7 1543.4 794.4 1539 793.7 1541 791.9 1545.1 789.2 1546 784.4 Q1545 777 1539.4 769 L1538.8 758.3 1540.8 749.1 Q1544.1 740.3 1542.3 732 L1536.3 739.7 1533.2 741.7 Q1529.5 746 1530.1 739.3 L1534.9 733.5 1539.9 724 Q1540.6 721.4 1546 719.7 Z M1559.7 734 Q1563.1 737.4 1565 737.2 L1563.4 744.2 1561.9 745.2Z',
      'M1672 745 L1672 755.8 Q1663.4 762.6 1661.6 771.9 L1658.8 775.2 1660.4 776.4 1661.2 782 Q1668 781 1669.5 787.3 Q1670.6 794.5 1665.2 798.3 Q1660 800 1658.3 792 Q1656.3 787.5 1659.8 782.3 L1659 780.6 Q1652 778.6 1656 773.4 L1657.2 764.2 Q1661 750 1672 745Z',
      'M399 665 Q412 660 423 648 L431 657 428 673 423 687 427 706 414 707 411 690 405 708 400 705Z M1217 665 L1239 661 1247 668 1255 668 1256 687 1253 705 1242 713 1234 693 1228 709 1221 710Z'
    ]
  };
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const folder='/ay-club-v4/court/';
  // Each player owns the details that belong to them, even on the glass.
  // The transparent margin gives the rackets room without enlarging a mask.
  const indoor=silhouettes.indoor;
  const [leftGlass,rightGlass]=indoor[20].split(' M').map(s=>s.startsWith('M')?s:'M'+s);
  const roster=[
    [0,37,695,94,802],
    [1,207,633,435,715,leftGlass],
    [2,218,756,293,849],
    [3,377,533,407,591],
    [4,405,552,431,614],
    [5,435,504,490,570],
    [6,765,497,788,541],
    [7,850,531,874,589],
    [8,908,549,938,610],
    [9,672,633,719,714],
    [10,649,705,705,825],
    [11,946,708,1023,808,indoor[12]],
    [13,952,878,1017,941],
    [14,1075,623,1107,742],
    [15,1216,617,1300,714,rightGlass],
    [16,1266,553,1336,621],
    [17,1337,608,1378,680],
    [18,1516,703,1572,805],
    [19,1650,740,1672,805]
  ];
  const arrivals=[10,16,3,11,1,7,17,6,2,18,9,4,15,8,0,14,5,19,13];
  const departures=[5,8,0,17,9,2,16,6,19,15,13,3,7,1,18,11,4,14,10];
  // Separate sports equipment for the figures whose hands were empty.
  // Coordinates are grip and face centre in the original 1672 × 941 court.
  // The silhouette and its prop share one animation clock, even when paused.
  const grips=new Map([
    [3,[386,553,379,557,.75]],
    [6,[772,519,767,525,.71]],
    [7,[856,558,849,562,.71]],
    [8,[918,575,910,579,.83]],
    [9,[705,678,716,684,.83]],
    [11,[994.5,758,983,767,.94]],
    [16,[1314,580,1306,584,.78]],
    [17,[1347,647,1337,652,.84]],
    [18,[1531,741,1518,746,.92]]
  ]);
  function racket(ctx,originX,originY,[hx,hy,fx,fy,angle]){
    ctx.save();
    const dx=fx-hx,dy=fy-hy,length=Math.hypot(dx,dy);
    ctx.translate(hx-originX,hy-originY);
    ctx.rotate(Math.atan2(dy,dx));
    ctx.scale(length/15,length/15*angle);
    ctx.globalCompositeOperation='source-over';
    ctx.globalAlpha=length>13?.99:.90;
    ctx.filter='blur(.34px)';
    // The short wrapped grip starts between the fingers.
    ctx.fillStyle='#15233c';ctx.fillRect(.8,-1.1,8,2.2);
    ctx.fillStyle='#c1cde1';ctx.fillRect(1.7,-1.2,1.3,2.4);
    const face=ctx.createLinearGradient(11,-6,18,6);
    face.addColorStop(0,'#526887');face.addColorStop(.23,'#25344f');
    face.addColorStop(.68,'#0c152b');face.addColorStop(1,'#222d46');
    ctx.beginPath();ctx.moveTo(6,0);
    ctx.bezierCurveTo(9,-3.5,11,-6.1,15.4,-6.1);
    ctx.bezierCurveTo(24.8,-6.1,24.8,6.1,15.4,6.1);
    ctx.bezierCurveTo(11,6.1,9,3.5,6,0);
    ctx.fillStyle=face;ctx.fill();ctx.strokeStyle='#080f20';ctx.lineWidth=1.06;ctx.stroke();
    ctx.beginPath();ctx.moveTo(10.8,-3.9);ctx.quadraticCurveTo(16.8,-8.5,21.2,-2.4);
    ctx.strokeStyle='#9ca9c4';ctx.lineWidth=.74;ctx.stroke();
    ctx.fillStyle='#546789';
    for(let row=-1;row<=1;row++)for(let col=-1;col<=1;col++){
       ctx.beginPath();ctx.arc(15.5+col*2.24,row*2.2,.49,0,Math.PI*2);ctx.fill();
    }
    ctx.restore();
  }
  function cutout(photo,paths,bounds,inside,id){
    const [left,top,right,bottom]=bounds;
    const x=Math.max(0,left-17),y=Math.max(0,top-17);
    const w=Math.min(photo.naturalWidth,right+17)-x,h=Math.min(photo.naturalHeight,bottom+17)-y;
    const tile=document.createElement('canvas'),matte=document.createElement('canvas');
    tile.width=matte.width=w;tile.height=matte.height=h;
    const edge=matte.getContext('2d'),layer=tile.getContext('2d');
    edge.translate(-x,-y);
    if(inside){
      // Clip the actual photograph at the silhouette. Native anti-aliasing covers
      // fractional pixels. A blur or an expanded stroke brings in the old floor.
      for(const d of paths)edge.fill(new Path2D(d),'evenodd');
      layer.drawImage(matte,0,0);
    }else{
      edge.lineWidth=10;edge.lineJoin='round';
      for(const d of paths){const path=new Path2D(d);edge.fill(path);edge.stroke(path)}
      layer.filter='blur(3.15px)';
      layer.drawImage(matte,0,0);layer.filter='none';
    }
    layer.globalCompositeOperation='source-in';
    layer.drawImage(photo,x,y,w,h,0,0,w,h);
    // Keep a small contact shadow under the trainers on the foreground court.
    // It fades with its player and does not carry across the old court lines.
    if(inside){
      const feet={9:[[681,705,7],[707,708,6]],10:[[670,821,8],[687,824,10]],11:[[1009,796,9],[1002,800,10]],18:[[1548,798,9]]};
      layer.save();layer.globalCompositeOperation='destination-over';
      for(const [sx,sy,rx] of (id==null?Object.values(feet).flat():feet[id]||[])){
        layer.save();layer.translate(sx-x,sy-y);layer.scale(rx*1.5,3.1);
        const shadow=layer.createRadialGradient(0,0,0,0,0,1);
        shadow.addColorStop(0,'rgba(5,21,52,.48)');shadow.addColorStop(1,'rgba(5,21,52,0)');
        layer.fillStyle=shadow;layer.fillRect(-1,-1,2,2);layer.restore();
      }
      layer.restore();
    }
    if(inside && grips.has(id))racket(layer,x,y,grips.get(id));
    if(inside && id==null)grips.forEach(grip=>racket(layer,x,y,grip));
    tile.className='player';
    if(id!=null)tile.dataset.player=id;
    Object.assign(tile.style,{left:x/photo.naturalWidth*100+'%',top:y/photo.naturalHeight*100+'%',
      width:w/photo.naturalWidth*100+'%',height:h/photo.naturalHeight*100+'%'});
    return tile;
  }
  // One illustrated route to the court per person. Coordinates are taken from
  // the head (or the highest visible part) in the original court photograph.
  const routes=[
    [11,989,712,'instagram','Instagram video ad','Booked a first session'],
    [10,678,710,'text','SMS follow-up','Rebooked a missed trial'],
    [17,1364,612,'email','Member email campaign','Brought a guest'],
    [2,265,758,'social','Local Facebook ad','Joined a beginners’ class'],
    [8,925,551,'film','Coach introduction video','Booked a lesson'],
    [1,230,635,'calendar','Online booking page','Reserved a trial place'],
    [18,1553,707,'text','Booking reminder','Attended a first session'],
    [3,392,534,'email','Waiting list email','Took a cancelled slot'],
    [14,1090,631,'instagram','Instagram Stories ad','Booked a social game'],
    [0,54,697,'email','Off-peak email offer','Booked a weekday court'],
    [16,1325,556,'calendar','Trial booking link','Chose an evening session'],
    [6,779,501,'social','Facebook retargeting','Returned to book a court'],
    [19,1668,751,'text','SMS invitation','Joined a club open day'],
    [9,689,636,'email','Follow-up after a trial','Booked a second visit'],
    [15,1278,618,'film','Club tour video','Booked a visit'],
    [4,419,557,'calendar','Online sign-up form','Joined a coaching group'],
    [13,985,883,'email','Lapsed member email','Returned to the club'],
    [5,482,506,'text','New enquiry follow-up','Confirmed a trial date'],
    [7,862,533,'email','Membership invitation','Joined after a trial']
  ];
  const artwork={
    instagram:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.8" r=".75" fill="currentColor" stroke="none"/>',
    text:'<path d="M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-9l-6 3v-3.2a2 2 0 0 1-1-1.8V6a2 2 0 0 1 2-2Z"/><path d="M7.5 9h9m-9 4h5"/>',
    email:'<rect x="2" y="4.5" width="20" height="15" rx="3"/><path d="m3.5 7 8.5 6 8.5-6"/>',
    calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M7 3v4m10-4v4M9 15l2 2 4-4"/>',
    social:'<path d="M4 9h4l12-5v16L8 15H4a2 2 0 0 1-2-2v-2a2 2 0 0 1 2-2ZM8 9v6l1 5H6l-1-5"/>',
    film:'<rect x="2" y="4" width="20" height="16" rx="4"/><path d="m10 9 5 3-5 3Z"/>'
  };
  const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
  function cast(h){
    const group=h.querySelector('.lineup'),base=group.parentElement;
    const b=base.getBoundingClientRect(),g=group.getBoundingClientRect();
    const sx=g.width/1672,sy=g.height/941,w=b.width,t=b.height;
    const x=n=>g.left-b.left+sx*n,y=n=>g.top-b.top+sy*n;
    const seen=routes.flatMap(([id,cx,cy,icon,channel,result])=>{
      const [,l,top,r,bottom]=roster.find(p=>p[0]===id);
      // Reflections on the glass do not count as a second player.
      const left=x(id===15?1264:l),right=x(id===1?248:r);
      if(right<=0||left>=w||y(top)>=t||y(bottom)<=0)return [];
      return [{id,icon,channel,result,left:x(l),top:y(top),width:(r-l)*sx,height:(bottom-top)*sy,
        view:[l,top,r-l,bottom-top].join(' '),px:clamp(x(cx),7,w-7),py:clamp(y(cy)-8,6,t-6)}];
    });
    return {seen,b,w,t};
  }
  function overlaps(a,b,gap=8){
    return a.x<b.x+b.w+gap&&a.x+a.w+gap>b.x&&a.y<b.y+b.h+gap&&a.y+a.h+gap>b.y;
  }
  function scoreLabel(player,w,t,box,excluded,previous){
    const {px,py}=player,edge=10,space=clamp(t*.095,38,98);
    const options=[];
    const feet=player.top+player.height+6;
    const subject={x:player.left,y:player.top,w:player.width,h:player.height};
    const score=(left,top)=>{
      const x=clamp(left,edge,w-box.w-edge),y=clamp(top,edge,t-box.h-edge);
      const area={x,y,...box};
      const goal=y>=feet?feet:py;
      const nx=clamp(px,x+17,x+box.w-17),ny=clamp(goal,y,y+box.h);
      const distance=Math.hypot(nx-px,ny-goal);
      const blocked=excluded.some(e=>overlaps(e,area,9));
      const overlap=previous && overlaps(area,previous.area,18);
      const above=py-y-box.h;
      const cost=(blocked?100000:0)+(overlaps(subject,area,5)?50000:0)
        +(distance<10?12000:0)+(distance<16?160:0)+(overlap?230:0)
        +Math.abs(distance-space)+.22*Math.abs(x+box.w/2-px)+(above>15?0:above>=0?36:76);
      options.push({area,nx,ny,goal,cost});
    };
    for(const X of [px-box.w/2,px-22,px-box.w+22,px+55,px-box.w-55,excluded[0].x+excluded[0].w+20,w-box.w-edge,edge]){
      for(const Y of [py-box.h-space,py-box.h-21,feet+space,feet+19,excluded[0].y+excluded[0].h+14,py+24,t-box.h-16]){
        score(X,Y);
      }
    }
    return options.sort((a,b)=>a.cost-b.cost)[0];
  }
  function direction(note,p,place){
    const {area,nx,ny,goal:py}=place,{px}=p;
    const badge=note.querySelector('.arrival-badge'),line=note.querySelector('.arrival-stroke');
    Object.assign(badge.style,{left:area.x+'px',top:area.y+'px'});
    const l=Math.min(nx,px)-6,t=Math.min(ny,py)-6;
    Object.assign(line.style,{left:l+'px',top:t+'px',width:(Math.abs(nx-px)+12)+'px',height:(Math.abs(ny-py)+12)+'px'});
    const m=(ny+py)/2-t;
    line.firstChild.setAttribute('d','M'+(nx-l)+' '+(ny-t)+' C'+(nx-l)+' '+m+' '+(px-l)+' '+m+' '+(px-l)+' '+(py-t));
    line.lastChild.setAttribute('cx',px-l);line.lastChild.setAttribute('cy',py-t);
    const trace=note.querySelector('.arrival-trace');
    Object.assign(trace.style,{left:p.left+'px',top:p.top+'px',width:p.width+'px',height:p.height+'px'});
  }
  function arrivalNotes(h){
    const base=h.querySelector('.base'),title=h.querySelector('.headline'),{seen,b,w,t}=cast(h);
    const notes=seen.map(p=>{
      const el=document.createElement('div');
      el.className='arrival-note';el.dataset.for=p.id;
      el.setAttribute('aria-hidden','true');
      el.innerHTML='<svg class="arrival-trace" viewBox="'+p.view+'"><path d="'+indoor[p.id]+'"/></svg>'+
        '<svg class="arrival-stroke"><path pathLength="1"/><circle r="3.6"/></svg>'+
        '<div class="arrival-badge"><span class="channel-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round">'+artwork[p.icon]+'</svg></span><span class="arrival-copy"><span>'+p.channel+'</span><strong>'+p.result+'</strong></span></div>';
      base.append(el);
      const badge=el.lastChild,line=badge.previousSibling,trace=el.firstChild;
      return {el,badge,line,trace,p};
    });
    const limits=[title,h.querySelector('.basebar'),h.querySelector('.motion-toggle'),h.querySelector('.mast')].flatMap(el=>{
      if(!el)return [];
      const r=el.getBoundingClientRect();
      return r.width&&r.height?[{x:r.left-b.left,y:r.top-b.top,w:r.width,h:r.height}]:[];
    });
    const boxes=notes.map(({badge})=>({w:badge.offsetWidth,h:badge.offsetHeight}));
    let at=180,last;
    notes.forEach((n,i)=>{
      const place=scoreLabel(n.p,w,t,boxes[i],limits,last);
      if(last){
        const near=overlaps(last.area,place.area,24)||Math.abs(last.p.px-n.p.px)<boxes[i].w+36;
        at+=w<=850||t<480||near?2370:1250;
      }
      n.at=at;direction(n.el,n.p,place);last={...place,p:n.p};
    });
    const depart=at+3450;
    const starts=new Map(notes.map(n=>[n.p.id,n.at+500]));
    const ends=new Map([...notes].sort((a,b)=>departures.indexOf(a.p.id)-departures.indexOf(b.p.id)).map((n,i)=>[n.p.id,depart+i*130]));
    const duration=depart+notes.length*130+990;
    function animate(add){
      notes.forEach(({at,badge,line,trace})=>{
        const play=(el,frames)=>add(el,frames.map(([dt,opacity,extra])=>({offset:(at+dt)/duration,opacity,...extra,easing:'cubic-bezier(.24,.72,.24,1)'})));
        play(badge,[[0,0,{transform:'translateY(6px)'}],[300,1,{transform:'none'}],[1950,1,{transform:'none'}],[2280,0,{transform:'translateY(-4px)'}]]);
        play(line.firstChild,[[150,0,{strokeDashoffset:1}],[240,1,{strokeDashoffset:.85}],[580,1,{strokeDashoffset:0}],[1790,1,{strokeDashoffset:0}],[2130,0,{strokeDashoffset:0}]]);
        play(line.lastChild,[[470,0],[650,1],[1750,1],[2070,0]]);
        play(trace,[[480,0],[820,.94],[1050,.85],[1860,0]]);
      });
    }
    return {starts,ends,duration,animate,remove:()=>notes.forEach(n=>n.el.remove())};
  }
  function loop(h,tiles,inside){
    const em=h.querySelector('.headline em');
    const animations=[];
    const button=document.createElement('button');
    button.type='button';button.className='motion-toggle';
    button.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path class="pause" d="M6.5 5h3.7v14H6.5zM13.8 5h3.7v14h-3.7z"/><path class="play" d="M7 4l12 8-12 8z"/></svg>';
    let visible=false,manual=false,sequence,cycle=12400;
    function control(){
      const staticView=reduced.matches||!Element.prototype.animate;
      button.hidden=staticView;
      button.dataset.paused=String(manual);
      const label=(manual?'Play':'Pause')+' court animation';
      button.setAttribute('aria-label',label);button.title=label;
      const running=!manual&&visible&&!document.hidden&&!staticView;
      h.dataset.playback=staticView?'still':running?'playing':'paused';
      for(const animation of animations){
        if(running)animation.play();
        else animation.pause();
      }
    }
    function add(el,frames){
      const animation=el.animate(frames,{duration:cycle,iterations:Infinity,fill:'both'});
      animation.pause();animation.currentTime=0;animations.push(animation);
    }
    function prepare(keepTime=false){
      const elapsed=keepTime===true&&animations[0]?animations[0].currentTime%cycle:0;
      animations.splice(0).forEach(animation=>animation.cancel());
      sequence?.remove();sequence=null;
      em.classList.remove('court-accent');
      tiles.forEach(([,tile])=>tile.hidden=false);
      if(!reduced.matches&&Element.prototype.animate){
        button.hidden=false;
        if(inside&&h.closest('.site-main')){
          sequence=arrivalNotes(h);cycle=sequence.duration;
          sequence.animate(add);
        }
        for(const [id,tile] of tiles){
          // Omit the off-camera players from the clock as well as the labels.
          tile.hidden=!!sequence&&!sequence.starts.has(id);
          if(tile.hidden)continue;
          const start=sequence?sequence.starts.get(id):inside?420+arrivals.indexOf(id)*222:520;
          const end=sequence?sequence.ends.get(id):inside?7900+departures.indexOf(id)*181:8840;
          const fadeIn=inside?560:1890,fadeOut=inside?660:1850;
          add(tile,[
            {opacity:0,offset:0},
            {opacity:0,offset:start/cycle,easing:'cubic-bezier(.32,0,.26,1)'},
            {opacity:1,offset:(start+fadeIn)/cycle},
            {opacity:1,offset:end/cycle,easing:'cubic-bezier(.5,0,.57,1)'},
            {opacity:0,offset:(end+fadeOut)/cycle},
            {opacity:0,offset:1}
          ]);
        }
        em.classList.add('court-accent');
        add(em,[
          {backgroundPosition:'0% 50%',offset:0},
          {backgroundPosition:'0% 50%',offset:.07,easing:'ease-in-out'},
          {backgroundPosition:'52% 50%',offset:.44,easing:'ease-in-out'},
          {backgroundPosition:'68% 50%',offset:.64,easing:'ease-in-out'},
          {backgroundPosition:'100% 50%',offset:.97},
          {backgroundPosition:'100% 50%',offset:1}
        ]);
      }
      if(elapsed)animations.forEach(a=>a.currentTime=elapsed%cycle);
      control();
    }
    button.addEventListener('click',()=>{manual=!manual;control()});
    h.append(button);
    prepare();
    if(inside&&h.closest('.site-main')){
      const box=h.querySelector('.base'),copy=h.querySelector('.headline');
      const size=()=>[box.offsetWidth,box.offsetHeight,copy.offsetWidth,copy.offsetHeight].join(',');
      let previous=size();
      const reframe=new ResizeObserver(()=>{
        const next=size();
        if(next!==previous){previous=next;prepare(true)}
      });
      reframe.observe(box);reframe.observe(copy);
    }
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;control()});
    observer.observe(h);
    document.addEventListener('visibilitychange',control);
    reduced.addEventListener('change',prepare);
  }
  function once(h,layer){
    let tween;
    const finish=()=>{tween?.kill();layer.style.maskImage='none';h.dataset.open='yes'};
    const reveal=()=>{
      if(reduced.matches||!window.gsap)return finish();
      const state={radius:-18};
      const draw=()=>{layer.style.maskImage='radial-gradient(ellipse farthest-corner at 49% 46%,black '+state.radius+'%,transparent '+(state.radius+18)+'%)'};
      draw();h.dataset.open='opening';
      tween=gsap.to(state,{radius:102,duration:3.1,ease:'sine.inOut',onUpdate:draw,onComplete:finish});
    };
    layer.style.maskImage='linear-gradient(transparent,transparent)';
    const observer=new IntersectionObserver(([entry])=>{
      if(entry.intersectionRatio<.42)return;
      observer.disconnect();reveal()
    },{threshold:.42});
    observer.observe(h);
    reduced.addEventListener('change',()=>{if(reduced.matches){observer.disconnect();finish()}});
  }
  // Mobile #visit: one decoded court and one transparent player layer.
  // Both share the same CSS crop. No masks or drawing on scroll or resize.
  async function revealMobileVisit(h,empty,photo,inside){
    const front=document.createElement('div');
    front.className='base';
    h.classList.add('court');
    h.setAttribute('role','img');
    h.setAttribute('aria-label',inside?'Players on indoor padel courts':'A player on a blue padel court');
    photo.alt=empty.alt='';
    const showPhoto=()=>{
      front.replaceChildren(photo);
      if(!front.isConnected)h.prepend(front);
      h.dataset.mode='photo';h.dataset.open='yes';h.dataset.ready='yes';
    };
    if(!inside && (reduced.matches || !Element.prototype.animate || !window.IntersectionObserver)){
      await photo.decode();
      return showPhoto();
    }
    empty.src=folder+(inside?'Indoor%20empty.webp':'Outdoor%20empty.webp');
    const decoded=await Promise.allSettled([empty.decode(),photo.decode()]);
    if(decoded[0].status==='rejected')return showPhoto();
    front.append(empty);h.prepend(front);
    if(decoded[1].status==='rejected'){
      h.setAttribute('aria-label',inside?'Indoor padel courts':'Outdoor padel court');
      h.dataset.ready='fallback';return;
    }
    const w=photo.naturalWidth,t=photo.naturalHeight;
    if(Math.abs(empty.naturalWidth/empty.naturalHeight-w/t)>.005)return showPhoto();
    let layer;
    try{
      layer=cutout(photo,silhouettes[h.dataset.photo],[0,0,w,t],inside);
    }catch(error){return showPhoto()}
    layer.setAttribute('aria-hidden','true');
    Object.assign(layer.style,{objectFit:'cover',objectPosition:'50% 50%',opacity:'0'});
    front.append(layer);
    h.dataset.mode='automatic';h.dataset.open='waiting';h.dataset.ready='yes';
    let observer,fade;
    const finish=()=>{
      observer?.disconnect();
      reduced.removeEventListener('change',onPreference);
      layer.style.opacity='1';
      if(fade){fade.onfinish=fade.oncancel=null;fade.cancel();fade=null}
      h.dataset.open='yes';
    };
    function onPreference(){if(reduced.matches)finish()}
    if(reduced.matches || !layer.animate || !window.IntersectionObserver)return finish();
    reduced.addEventListener('change',onPreference);
    observer=new IntersectionObserver(entries=>{
      if(h.dataset.open!=='waiting' || !entries.some(e=>e.isIntersecting && e.intersectionRatio>=.26))return;
      observer.disconnect();
      if(reduced.matches)return finish();
      h.dataset.open='opening';
      // Keep the final state in CSS so releasing the animation cannot flash empty.
      try{
        fade=layer.animate([{opacity:0},{opacity:1}],{
          duration:1650,easing:'cubic-bezier(.28,.05,.25,1)',fill:'both'
        });
        fade.onfinish=fade.oncancel=finish;
      }catch(error){finish()}
    },{threshold:.26});
    observer.observe(h);
  }
  async function build(h){
    const inside=h.dataset.photo==='indoor',hero=h.classList.contains('hero');
    const empty=new Image(),photo=new Image();
    empty.alt=inside?'Indoor padel courts':'Outdoor padel court';
    empty.draggable=photo.draggable=false;
    empty.fetchPriority=photo.fetchPriority=hero?'high':'auto';
    photo.src=folder+(inside?'Indoor%20enhanced.webp':'Original.webp');
    if(!hero && h.matches('#visit .process-pic') &&
       matchMedia('(max-width:850px),(hover:none),(pointer:coarse)').matches){
      return revealMobileVisit(h,empty,photo,inside);
    }
    // A single decoded photo stays in its own box on touch screens. No animated
    // mask, resize observer or canvas that Safari needs to repaint while scrolling.
    const staticVisit=!hero && matchMedia('(max-width:850px),(hover:none),(pointer:coarse),(prefers-reduced-motion:reduce)').matches;
    if(staticVisit && !inside){
      const still=document.createElement('div');
      still.className='base';
      photo.alt=inside?'Players on indoor padel courts':'A player on a blue padel court';
      h.classList.add('court');
      h.dataset.mode='photo';
      still.append(photo);h.prepend(still);
      await photo.decode();
      h.dataset.ready='yes';h.dataset.open='yes';return;
    }
    empty.src=folder+(inside?'Indoor%20empty.webp':'Outdoor%20empty.webp');
    const front=h.querySelector(':scope > .base')||document.createElement('div'),group=document.createElement('div');
    h.classList.add('court');h.dataset.mode='automatic';
    front.className='base';group.className='lineup';group.setAttribute('aria-hidden','true');
    front.prepend(empty,group);
    if(hero && !front.querySelector('.headline'))front.append(h.querySelector('.headline'));
    if(!hero){h.setAttribute('role','img');h.setAttribute('aria-label',inside?'Players on indoor padel courts':'A player on a blue padel court')}
    if(!front.isConnected)h.prepend(front);
    await Promise.all([empty.decode(),photo.decode()]);
    const width=photo.naturalWidth,height=photo.naturalHeight;
    if(Math.abs(empty.naturalWidth/empty.naturalHeight-width/height)>.005)throw Error('Mismatched court proportions');
    // Mirror object-fit: cover exactly. No whole-frame rendering during playback.
    function align(w,t){
      const scale=Math.max(w/width,t/height);
      group.style.width=(width*scale)+'px';group.style.height=(height*scale)+'px';
    }
    align(front.clientWidth,front.clientHeight);
    new ResizeObserver(([entry])=>align(entry.contentRect.width,entry.contentRect.height)).observe(front);
    const tiles=[];
    if(inside&&hero){
      for(const [id,x,y,x2,y2,attached] of roster){
        const paths=attached?[indoor[id],attached]:[indoor[id]];
        tiles.push([id,cutout(photo,paths,[x,y,x2,y2],inside,id)]);
      }
    } else tiles.push([0,cutout(photo,silhouettes[h.dataset.photo],[0,0,width,height],inside)]);
    group.append(...tiles.map(([,el])=>el));
    if(hero)loop(h,tiles,inside);
    else if(staticVisit){
      // On the alternate page the indoor shot includes the corrected equipment.
      // Keep its finished composite stationary, without the animated mask.
      h.dataset.open='yes';h.dataset.mode='photo';
    }else once(h,group);
    h.dataset.ready='yes';
  }
  document.querySelectorAll('[data-photo]').forEach(h=>build(h).catch(()=>{h.dataset.ready='failed'}));
})();
