from pymongo import MongoClient

# Connect to MongoDB
client = MongoClient("mongodb://localhost:27017/")
db = client["cropDB"]

# Clear collections
users_deleted = db["users"].delete_many({}).deleted_count
predictions_deleted = db["predictions"].delete_many({}).deleted_count

print(f"Deleted {users_deleted} users")
print(f"Deleted {predictions_deleted} predictions")
print("Database cleared successfully!")