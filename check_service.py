"""Smoke test with a fresh, unpaired room. No projects are touched."""
import json, secrets, urllib.request
host = "https://ruforma-mcp.imo-ruforma.workers.dev"
def request(path, body=None, headers=None):
    req = urllib.request.Request(host + path, data=body, headers={"User-Agent":"RuFormaStudio/1.0.15", **(headers or {})})
    try:
        with urllib.request.urlopen(req,timeout=15) as response:
            return json.load(response)
    except urllib.error.HTTPError as exc:
        print(exc.status, exc.headers.get("Server"),exc.read(300))
        raise
assert request("/health")["service"] == "RuForma MCP"
assert request("/presence", b"", {"X-Session":secrets.token_hex(16)})["active"] >= 1
room="/mcp/"+secrets.token_hex(20)
for method in ["initialize","tools/list"]:
    body=json.dumps(dict(jsonrpc="2.0",id=1,method=method,params={"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"Check","version":"1"}})).encode()
    result=request(room,body,{"Content-Type":"application/json","Accept":"application/json, text/event-stream"})["result"]
    if method=="tools/list": print(len(result["tools"]), "MCP tools available")
    else: print(result["serverInfo"]["title"])

# A randomly generated invalid password must never return usage statistics.
try:
    urllib.request.urlopen(urllib.request.Request(
        host + "/admin/usage", data=secrets.token_hex(24).encode(),
        headers={"Content-Type": "text/plain"}), timeout=15)
except urllib.error.HTTPError as exc:
    assert exc.code in (403, 429), exc.code
    print("Usage endpoint rejects unauthenticated requests")
else:
    raise AssertionError("Admin usage was publicly readable")
