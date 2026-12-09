from pydantic import BaseModel, ConfigDict, Field


class BookBase(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: str = Field(min_length=3, max_length=50)
    description: str = Field(min_length=5, max_length=500)
    author: str = Field(min_length=3, max_length=50)
    price: int = Field(gt=0, le=100000)
    type: str = Field(min_length=3, max_length=30)


class BookCreate(BookBase):
    pass


class BookUpdate(BookBase):
    pass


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


class SearchNotFoundResponse(BaseModel):
    message: str
    keyword: str
