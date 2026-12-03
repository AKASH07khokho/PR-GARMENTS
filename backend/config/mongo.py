from pymongo import MongoClient
from config.settings import Config

client = MongoClient(Config.MONGO_URI, serverSelectionTimeoutMS=5000)
mongo_db = client["pr_garments"]
pr_garments_collection = mongo_db["pr_garments"]
products_collection = mongo_db["products"]
orders_collection = mongo_db["orders"]
