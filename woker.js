export default {
  async fetch(request) {
    const url = new URL(request.url);
    const host = url.host;
    const path = url.pathname;

    // --------------------------
    // 固定目标地址：你的简历页路径
    // --------------------------
    const BASE_ORIGIN = "https://rxresu.me";
    // 替换为你的简历页路径
    const MY_RESUME_PATH = "/tusi1558/backend-software-engineer";

    // --------------------------
    // 关键：强制根路径重定向到你的简历页
    // --------------------------
    if (path === "/" || path === "") {
      // 直接 302 重定向到你的简历路径，让浏览器自己请求
      return Response.redirect(`https://${host}${MY_RESUME_PATH}`, 302);
    }

    // --------------------------
    // 其他路径（包括简历路径本身）：直通代理到 rxresu.me
    // --------------------------
    const targetUrl = new URL(path, BASE_ORIGIN);

    // 构造请求头
    const reqHeaders = new Headers(request.headers);
    reqHeaders.set("Host", targetUrl.host);
    reqHeaders.set("Referer", BASE_ORIGIN);
    reqHeaders.delete("Origin");

    // 转发请求
    const response = await fetch(targetUrl, {
      method: request.method,
      headers: reqHeaders,
      body: request.body,
      redirect: "follow"
    });

    // 处理响应头，移除安全限制
    const resHeaders = new Headers(response.headers);
    resHeaders.set("Access-Control-Allow-Origin", "*");
    resHeaders.delete("Content-Security-Policy");
    resHeaders.delete("Content-Security-Policy-Report-Only");
    resHeaders.delete("X-Frame-Options");

    // 如果是 HTML，重写页面里的 rxresu.me 域名
    const contentType = resHeaders.get("content-type") || "";
    if (contentType.includes("text/html")) {
      let html = await response.text();
      html = html.replace(/https:\/\/rxresu\.me/g, `https://${host}`);
      return new Response(html, {
        status: response.status,
        headers: resHeaders
      });
    }

    // 如果是 JSON，重写其中的 rxresu.me 域名，下载简历文件
    if (contentType.includes("application/json")) {
      let json = await response.json();
      if (json.json && json.json.url) {
        json.json.url = json.json.url.replace(/https:\/\/rxresu\.me/g, `https://${host}`);
      }
      return new Response(JSON.stringify(json), {
        status: response.status,
        headers: resHeaders
      });
    }

    // 静态资源直接返回
    return new Response(response.body, {
      status: response.status,
      headers: resHeaders
    });
  }
};