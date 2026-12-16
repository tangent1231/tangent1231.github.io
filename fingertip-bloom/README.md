# 指尖花開 · Fingertip Bloom

[指尖花開](https://tangent1231.github.io/fingertip-bloom/) · [原版與 3D 對比](https://tangent1231.github.io/fingertip-bloom/#compare) · [只看 3D](https://tangent1231.github.io/fingertip-bloom/#3d) · [掌中天氣](https://tangent1231.github.io/fingertip-bloom/#weather) · [飛雪](https://tangent1231.github.io/fingertip-bloom/#snow)

這是一件在瀏覽器內運行的互動作品。花朵模式的靈感來自 [Ai林爻的手勢互動示範](https://www.bilibili.com/video/BV13Z4B6wEU5/)。網頁使用原創花期圖像、山水畫和配樂。

## 操作

選「開啟手勢」，讓鏡頭看見一隻手的手腕和指尖。

- 開花模式中，握拳讓花合攏，慢慢攤開手掌讓花盛開。四款花為芍藥、白蓮、粉荷及櫻花。也可在花朵上拖動、用滑桿或鍵盤操作，並儲存花箋。
- 「3D 花朵」會把原版和 3D 模型放在一起。兩者共用花種、手勢和開合滑桿。直接用連結進入會示範一次開花，已啟用減少動態效果時會保持靜止。從原版切換時會保留原本的花期。
- 拖曳模型可轉動視角，滾輪或雙指可縮放。選「只看 3D」近看花瓣，點花或按「自動開合」觀察花瓣運動。模型取得鍵盤焦點時，方向鍵轉動視角，+ 和 - 縮放，Home 復位。儲存對比圖或單張花箋均不會包含鏡頭畫面。
- 掌中天氣中，攤掌引導太陽，豎起食指並舉高增加雨量，比 V 引雷，張掌橫揮起風，握拳恢復平靜。
- 伸出食指、中指、無名指，收起小指就會下雪。舉高手讓雪變密，放低手讓雪變疏，左右移動改變飄雪方向。
- 也能按下方天氣圖示並在畫上拖動。只有按下「開啟音樂」才會播放音樂。
- 鏡頭影像由瀏覽器在本機辨識，不會上傳，也不會出現在下載圖片中。頁面不要求麥克風權限。離開分頁會關閉鏡頭和音樂。

## 本機運行

在倉庫根目錄執行以下指令，然後前往 <http://localhost:8080/fingertip-bloom/>。無須建置，遠端使用鏡頭須透過 HTTPS。

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

## 實作

- `bloom.js` 用 Canvas 依開合比例選取單一畫格。每種花的 9 個關鍵畫面已在離線環境用 RIFE 4.25 補至 65 幀。四張 4 × 4 WebP 圖集加上盛開特寫構成一段動畫。完整圖集尚未載入時，用 9 格小圖集代替。
- `flower-view.js` 以 Three.js 和 WebGL 2 即時繪製原創參數模型。花瓣、花蕊和花萼分別由 `flower-petals.js`、`flower-core.js` 和 `flower-calyx.js` 建立。花苞的瓣緣沿橢球面搭接，綻放時外瓣先舒展，內瓣逐漸鬆開。每根花絲沿曲線生長，末端有花藥與花粉，白蓮及粉荷另有帶凹窩的蓮蓬。`flower-veins.js` 分別繪製分岔及縱向的花脈。著色器利用花脈調整凹凸與透光程度，再以深度剝離取得下一層的顏色，模擬花瓣之間的透光和陰影。缺少 WebGL 2 支援時仍能使用原版。
- `hand.js` 與 `hand-worker.js` 按需載入 [MediaPipe Hand Landmarker](vendor/README.md)。利用手腕與指尖距離、指節長度及手掌寬度估計開合比例。
- `weather-gesture.js` 從連續的手部關鍵點判斷姿勢和速度。山水場景由 `weather.js` 繪製，`weather-music.js` 使用 Web Audio 即時合成各種天氣的五聲音階配樂。
- Cormorant Garamond 由 Fontsource 提供，[字體授權](assets/font-license.txt)。
