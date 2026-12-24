from fastapi import FastAPI

app = FastAPI(title="C-FIT matcher")


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}
