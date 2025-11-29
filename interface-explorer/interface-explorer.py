from flask import Flask, render_template, send_from_directory
import json

try:
  import iris
  USE_IRIS = True
except:
  USE_IRIS = False

if USE_IRIS:
  from ie import get_interfaces
  from ie.jobs import get_jobs_by_config

app = Flask(__name__)

@app.route('/')
def index(name=None):
  return render_template('index.html')

@app.route('/interfaces/')
def interfaces():
  if USE_IRIS:
    return json.dumps(list(get_interfaces()))

  else:
    return send_from_directory('data', 'example_interfaces.js')

@app.route('/jobs/')
def jobs():
  if USE_IRIS:
    return json.dumps(get_jobs_by_config())

  else:
    return send_from_directory('data', 'example_jobs.js')
