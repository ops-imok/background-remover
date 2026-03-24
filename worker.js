/**
 * 背景移除工具 - Cloudflare Workers
 * 使用 remove.bg API
 */

export default {
  async fetch(request, env) {
    // 获取 API Key
    const API_KEY = env.REMOVE_BG_API_KEY;
    
    if (!API_KEY) {
      return new Response("API Key 未配置", { status: 500 });
    }

    if (request.method === "GET") {
      return new Response(html, {
        headers: { "Content-Type": "text/html" }
      });
    }

    if (request.method === "POST") {
      const formData = await request.formData();
      const image = formData.get("image_file");
      
      if (!image) {
        return new Response("No image", { status: 400 });
      }

      // 调用 remove.bg API
      const apiFormData = new FormData();
      apiFormData.append("image_file", image);
      apiFormData.append("size", "auto");

      const apiResponse = await fetch("https://api.remove.bg/v1.0/removebg", {
        method: "POST",
        headers: {
          "X-Api-Key": API_KEY
        },
        body: apiFormData
      });

      if (!apiResponse.ok) {
        return new Response("API Error: " + apiResponse.status, { 
          status: apiResponse.status 
        });
      }

      return new Response(apiResponse.body, {
        headers: {
          "Content-Type": "image/png",
          "Content-Disposition": "inline"
        }
      });
    }

    return new Response("Not Found", { status: 404 });
  }
};

const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>背景移除工具</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; max-width: 600px; margin: 50px auto; padding: 20px; background: #f5f5f5; }
    h1 { text-align: center; color: #333; }
    .drop-zone { border: 3px dashed #ccc; padding: 50px; text-align: center; border-radius: 15px; cursor: pointer; background: white; transition: all 0.3s; }
    .drop-zone:hover { border-color: #4a90d9; background: #f0f7ff; }
    .drop-zone.dragover { border-color: #4a90d9; background: #e6f0fa; }
    #result { margin-top: 30px; text-align: center; }
    #result img { max-width: 100%; border-radius: 10px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
    button { background: #4a90d9; color: white; border: none; padding: 12px 30px; border-radius: 8px; font-size: 16px; cursor: pointer; margin-top: 15px; }
    button:hover { background: #357abd; }
    .loading { color: #666; font-size: 18px; }
    .error { color: #d9534f; }
  </style>
</head>
<body>
  <h1>🖼️ 背景移除工具</h1>
  <div class="drop-zone" id="dropZone">
    <p style="font-size: 18px;">📁 点击上传图片或拖拽到这里</p>
    <p style="color: #999; font-size: 14px;">支持 JPG, PNG, WebP</p>
  </div>
  <input type="file" id="file" accept="image/*" style="display:none">
  <div id="result"></div>
  <script>
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('file');
    const resultDiv = document.getElementById('result');

    dropZone.onclick = () => fileInput.click();
    
    dropZone.ondragover = (e) => { e.preventDefault(); dropZone.classList.add('dragover'); };
    dropZone.ondragleave = () => dropZone.classList.remove('dragover');
    dropZone.ondrop = (e) => {
      e.preventDefault();
      dropZone.classList.remove('dragover');
      if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
    };

    fileInput.onchange = () => { if (fileInput.files[0]) handleFile(fileInput.files[0]); };

    async function handleFile(file) {
      if (!file || !file.type.startsWith('image/')) return;
      
      resultDiv.innerHTML = '<p class="loading">⏳ 处理中，请稍候...</p>';
      
      const formData = new FormData();
      formData.append('image_file', file);
      formData.append('size', 'auto');
      
      try {
        const response = await fetch('', { method: 'POST', body: formData });
        
        if (!response.ok) {
          resultDiv.innerHTML = '<p class="error">❌ 处理失败，请重试</p>';
          return;
        }
        
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        resultDiv.innerHTML = 
          '<h3>✅ 完成！</h3><img src="' + url + '"><br>' +
          '<a href="' + url + '" download="removed-bg.png"><button>⬇️ 下载透明图</button></a>';
      } catch (e) {
        resultDiv.innerHTML = '<p class="error">❌ 错误: ' + e.message + '</p>';
      }
    }
  </script>
</body>
</html>`;
