import copy
import json
import os
from pathlib import Path
from threading import Lock

try:
  from pymongo import MongoClient
except ImportError:
  MongoClient = None


BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
DATA_FILE = DATA_DIR / "app_db.json"
FILE_LOCK = Lock()


def _default_data():
  return {
    "users": [],
    "predictions": []
  }


def _normalize_query_value(key, value):
  if key == "email" and isinstance(value, str):
    return value.lower()

  return value


def _matches_query(document, query):
  query = query or {}

  for key, expected_value in query.items():
    if _normalize_query_value(key, document.get(key)) != _normalize_query_value(key, expected_value):
      return False

  return True


class LocalJSONStore:
  def __init__(self, filepath):
    self.filepath = Path(filepath)
    self.filepath.parent.mkdir(parents=True, exist_ok=True)

    if not self.filepath.exists():
      self.write(_default_data())

  def read(self):
    with FILE_LOCK:
      try:
        return json.loads(self.filepath.read_text(encoding="utf-8"))
      except (json.JSONDecodeError, FileNotFoundError):
        data = _default_data()
        self._write_unlocked(data)
        return data

  def write(self, data):
    with FILE_LOCK:
      self._write_unlocked(data)

  def _write_unlocked(self, data):
    temp_path = self.filepath.with_suffix(".tmp")
    temp_path.write_text(json.dumps(data, indent=2), encoding="utf-8")
    temp_path.replace(self.filepath)


class LocalUsersCollection:
  def __init__(self, store):
    self.store = store

  def find_one(self, query):
    users = self.store.read()["users"]

    for user in users:
      if _matches_query(user, query):
        return copy.deepcopy(user)

    return None

  def insert_one(self, doc):
    data = self.store.read()
    users = data["users"]
    record = copy.deepcopy(doc)
    record["email"] = record.get("email", "").lower()
    users.append(record)
    self.store.write(data)
    return {"inserted_id": record["email"]}

  def update_one(self, filter_query, update):
    data = self.store.read()

    for user in data["users"]:
      if not _matches_query(user, filter_query):
        continue

      if "$set" in update:
        for key, value in update["$set"].items():
          user[key] = value

      if "$unset" in update:
        for key in update["$unset"]:
          user.pop(key, None)

      self.store.write(data)
      return {"matched_count": 1, "modified_count": 1}

    return {"matched_count": 0, "modified_count": 0}


class LocalPredictionsCollection:
  def __init__(self, store):
    self.store = store

  def find(self, query=None):
    query = query or {}
    predictions = self.store.read()["predictions"]

    if not query:
      return copy.deepcopy(predictions)

    return [
      copy.deepcopy(item)
      for item in predictions
      if _matches_query(item, query)
    ]

  def insert_one(self, doc):
    data = self.store.read()
    record = copy.deepcopy(doc)
    record["email"] = record.get("email", "").lower()
    data["predictions"].append(record)
    self.store.write(data)
    return {"inserted_id": len(data["predictions"])}

  def delete_many(self, query=None):
    query = query or {}
    data = self.store.read()
    predictions = data["predictions"]

    if not query:
      deleted_count = len(predictions)
      data["predictions"] = []
      self.store.write(data)
      return deleted_count

    filtered_predictions = [
      item for item in predictions
      if not _matches_query(item, query)
    ]
    deleted_count = len(predictions) - len(filtered_predictions)
    data["predictions"] = filtered_predictions
    self.store.write(data)
    return deleted_count


def _create_local_collections():
  store = LocalJSONStore(DATA_FILE)
  return LocalUsersCollection(store), LocalPredictionsCollection(store), "local-json"


def _create_mongo_collections():
  if MongoClient is None:
    raise RuntimeError("pymongo is not installed")

  mongo_uri = os.getenv("MONGO_URI", "mongodb://localhost:27017/")
  mongo_db = os.getenv("MONGO_DB", "cropDB")
  client = MongoClient(mongo_uri, serverSelectionTimeoutMS=1000)
  client.admin.command("ping")
  database = client[mongo_db]
  return database["users"], database["predictions"], "mongo"


try:
  users_collection, predictions_collection, STORAGE_BACKEND = _create_mongo_collections()
except Exception as error:
  users_collection, predictions_collection, STORAGE_BACKEND = _create_local_collections()
  print(f"Falling back to local JSON storage: {error}")
