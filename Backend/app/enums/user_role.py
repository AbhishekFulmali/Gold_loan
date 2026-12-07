from enum import Enum

class UserRoleEnum(str, Enum):
    MAKER = "MAKER"
    CHECKER = "CHECKER"
    ADMIN = "ADMIN"
    CO = "CO"



# class UserRoleEnum(str, Enum):
#     MAKER = "MAKER"
#     CHECKER = "CHECKER"
#     ADMIN = "ADMIN"