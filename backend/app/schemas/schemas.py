from pydantic import BaseModel, ConfigDict, Field

class WordBase(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")
    word: str = Field(min_length=1, max_length=100)

class WordCreate(WordBase):
    definition: str = Field(min_length=1, max_length=2000)


