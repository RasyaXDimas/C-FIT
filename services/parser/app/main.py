from fastapi import FastAPI

app = FastAPI(title="C-FIT parser")


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}
