"""Statistics schema — response model for the admin stats endpoint."""

from pydantic import BaseModel


class StatsResponse(BaseModel):
    """Platform-wide statistics returned to admin users."""

    totalPosts: int
    totalUsers: int
    totalAdmins: int
    totalViewers: int
