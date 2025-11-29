import iris
import psutil
import socket

def get_connections(pid):
  for conn in psutil.Process(int(pid)).net_connections():
    if conn.family == socket.AF_UNIX:
      proto = 'unix'
      yield {
        'type': 'unix',
        'local': conn.laddr,
        'remote': conn.raddr,
        'status': conn.status,
      }
      continue

    if conn.type == socket.SocketKind.SOCK_STREAM:
      proto = 'tcp'
    elif conn.type == socket.SocketKind.SOCK_DGRAM:
      proto = 'udp'
    else:
      proto = 'unknown'

    if conn.family == socket.AF_INET6:
      proto += '6'

    if len(conn.laddr) == 0:
      laliases = []
    else:
      lip = conn.laddr[0]

      try:
        lhost, _laliases, lips = socket.gethostbyaddr(lip)
        laliases = [h for h in set([lhost, *_laliases, *lips])]
        laliases.sort()
      except:
        laliases = []

    if len(conn.raddr) == 0:
      raliases = []
    else:
      rip = conn.raddr[0]

      try:
        rhost, _raliases, rips = socket.gethostbyaddr(rip)
        raliases = [h for h in set([rhost, *_raliases, *rips])]
        raliases.sort()
      except:
        raliases = []

    yield {
      'proto': proto,
      'status': conn.status,

      'local': conn.laddr,
      'local_aliases': laliases,

      'remote': conn.raddr,
      'remote_aliases': raliases,
    }

def get_raw_jobs():
  sql_statement_class = iris._SQL.Statement
  query_instance = sql_statement_class._New()
  status = query_instance._PrepareClassQuery('Ens.Job', 'Enumerate')

  result_set = query_instance._Execute()

  i = 0
  while result_set._Next():
    i += 1

    flds = 'Job,ConfigName,Mode,Status,Detail,ActiveMessage,State'.split(',')

    rslt = {fld: result_set._Get(fld) for fld in flds}

    rslt['Connections'] = list(get_connections(rslt['Job']))

    yield(rslt)

def get_jobs_by_config():
  by_config = {}

  for job in get_raw_jobs():
    config = job['ConfigName']
    if config not in by_config:
      by_config[config] = []

    by_config[config].append(job)

  return by_config
