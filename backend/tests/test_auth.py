import pytest


@pytest.mark.asyncio
async def test_register_success(client):
    res = await client.post("/api/v1/auth/register", json={
        "displayName": "Test User",
        "username": "testuser",
        "password": "Test1234!",
        "confirmPassword": "Test1234!",
    })
    assert res.status_code == 201
    data = res.json()
    assert data["username"] == "testuser"
    assert data["role"] == "viewer"


@pytest.mark.asyncio
async def test_register_password_mismatch(client):
    res = await client.post("/api/v1/auth/register", json={
        "displayName": "Test User",
        "username": "testuser2",
        "password": "Test1234!",
        "confirmPassword": "Different!",
    })
    assert res.status_code == 400


@pytest.mark.asyncio
async def test_login_invalid_credentials(client):
    res = await client.post("/api/v1/auth/login", json={
        "username": "nonexistent",
        "password": "wrong",
    })
    assert res.status_code == 401


@pytest.mark.asyncio
async def test_me_unauthenticated(client):
    res = await client.get("/api/v1/auth/me")
    assert res.status_code == 401