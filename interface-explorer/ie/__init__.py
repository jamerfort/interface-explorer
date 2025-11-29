import iris

ITEM_PROPS = '''
AlertGroups
Category
ClassName
Comment
DisableErrorTraps
Enabled
Foreground
InactivityTimeout
LogTraceEvents
PoolSize
Schedule
'''.strip().split('\n')

def get_production_names():
  sql_statement_class = iris._SQL.Statement
  query_instance = sql_statement_class._New()
  status = query_instance._PrepareClassQuery('Ens.Config.Production', 'ProductionStatus')

  result_set = query_instance._Execute()

  i = 0
  while result_set._Next():
    i += 1
    yield result_set._Get('Production')

def get_interfaces():
  for production_name in get_production_names():
    p = iris.Ens.Config.Production._OpenId(production_name)

    # Trying this instead of
    # for item in p.Items
    # Got a unicode/start-byte error sometimes when using p.Items directly
    for i in range(p.Items.Count()):
      item = p.Items.GetAt(i+1)
      item_json = {}
      item_json['Name'] = item.Name
      item_json['Production'] = production_name


      item_json['Type'] = ({
        1: 'Service',
        2: 'Process',
        3: 'Operation',
      }).get(item.BusinessType(), 'Unknown')

      for prop in ITEM_PROPS:
        item_json[prop] = getattr(item, prop)

      item.PopulateModifiedSettings()

      # Trying this instead of
      # for s in item.ModifiedSettings:
      # Got a unicode/start-byte error sometimes when using p.Items directly
      for j in range(item.ModifiedSettings.Count()):
        s = item.ModifiedSettings.GetAt(j+1)
        item_json[s.Name] = s.Value

      yield item_json
