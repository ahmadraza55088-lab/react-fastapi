from pydantic import BaseModel, ConfigDict


class BookResponse(BaseModel):
    id: int
    name: str
    description: str | None
    author: str
    price: float
    type: str

    model_config = ConfigDict(from_attributes=True)


class BookActionResponse(BaseModel):
    status_code: int
    message: str
    data: BookResponse


class MessageResponse(BaseModel):
    status_code: int
    message: str