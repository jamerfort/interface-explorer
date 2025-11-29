(function(){
let name = 'IeApp';
let template = `
  <div class="header">
    <h1>Interface Explorer</h1>
    <ie-search-bar
      :interfaces="raw_interfaces"
      v-on:query="onQuery($event)"
    />

    <button
      class="conns"
      :class="{active: view == 'conns'}"
      @click="set_view('conns')"
      title="Connections View"
    >
      <img src="static/icons/hub.svg"/>
      <span>Connections</span>
    </button>

    <button
      class="settings"
      :class="{active: view == 'settings'}"
      @click="set_view('settings')"
      title="Settings View"
    >
      <img src="static/icons/table.svg"/>
      <span>Settings</span>
    </button>

    <button
      class="refresh"
      @click="refresh()"
      title="Refresh Data"
    >
      <img src="static/icons/refresh.svg"/>
      <span>Refresh</span>
    </button>
  </div>

  <div class="content" :class="'view-'+view">
    <template v-if="view == 'settings'">
      <div class="card interfaces">
        <h2>Interfaces</h2>
        <ie-table
          :columns="displayed_columns"
          :search-columns="search_columns"
          :available-columns="unused_columns"
          :interfaces="interfaces"

          @add-column="add_column($event)"
          @rm-column-idx="rm_column_idx($event)"
          @reset-columns="reset_columns()"
        ></ie-table>
      </div>
    </template>

    <template v-if="view == 'conns'">
      <div class="card">
        <div>
          <h2>Services</h2>
          <ie-service-conns-table
            :interfaces="services"
            :jobs="jobs_by_interface"
          ></ie-service-conns-table>
        </div>

        <div>
          <h2>Processes</h2>
          <ie-process-conns-table
            :interfaces="processes"
            :jobs="jobs_by_interface"
          ></ie-process-conns-table>
        </div>

        <div>
          <h2>Operations</h2>
          <ie-operation-conns-table
            :interfaces="operations"
            :jobs="jobs_by_interface"
          ></ie-operation-conns-table>
        </div>
      </div>
    </template>
  </div> <!-- content -->
`;

window.COMPONENTS.push({
  name: name,
  template: template,

  emits: [],

  data() {
    return {
      data_url: './interfaces/',
      jobs_url: './jobs/',
      raw_interfaces: [],
      jobs_by_interface: {},
      query: {matches: (i) => []},
      default_columns: ['Name', 'Enabled', 'Type', 'IPAddress', 'Port'],
      columns: ['Name', 'Enabled', 'Type', 'IPAddress', 'Port'],
      view: 'settings',
      refresh_timer: null,
      refresh_interval_seconds: 15,
    }
  },

  computed: {
    displayed_columns(){
      let cols = [...this.columns];

      if (cols.length > 0) {
        return cols;
      }

      return this.default_columns;
    },

    available_columns(){

      let columns = new Set(this.interfaces_with_jobinfo.flatMap(i => {
        return Object.keys(i);
      }));

      return [...columns]
        .filter(col => !col.startsWith('_'))
        .sort();
    },

    unused_columns(){
      return this.available_columns
        .filter(s => !this.displayed_columns.includes(s));
    },

    interfaces_with_jobinfo() {
      return this.raw_interfaces
        .map(i => ({...i, _Jobs: (this.jobs_by_interface[i.Name] || [])}))
        .map(i => ({...i, _Connections: i._Jobs.flatMap(j => j.Connections)}))
        .map(i => ({...i, PIDs: i._Jobs.map(j => j.Job)}))
        .map(i => ({...i, EstablishedConnections: i._Connections
          .filter(c => c.status == 'ESTABLISHED')
          .map(c => this.fmt_conn(c.local) + ' <==> ' + this.fmt_conn(c.remote))
        }))
    },

    matched_interfaces_and_settings(){
      return this.interfaces_with_jobinfo
        .map(i => ({interface: i, matches: this.query.matches(i)}))
        .filter(i => i.matches);
    },

    search_columns(){
      let cols = new Set(this.matched_interfaces_and_settings
        .flatMap(i => i.matches.map(m => m.name))
        .filter(i => !this.columns.includes(i)));

      return [...cols];
    },

    interfaces(){
      return this.matched_interfaces_and_settings
        .map(i => i.interface);
    },

    services() {
      return this.interfaces
        .filter(i => i.Type.toLowerCase() == 'service');
    },

    processes() {
      return this.interfaces
        .filter(i => i.Type.toLowerCase() == 'process');
    },

    operations() {
      return this.interfaces
        .filter(i => i.Type.toLowerCase() == 'operation');
    },
  },

  methods: {
    refresh(){
      this.load_data();
    },

    load_data() {
      fetch(this.data_url)
        .then(response => {
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
          return response.json(); // Parse the response body as JSON
        })
        .then(data => {
          this.raw_interfaces.splice(0, this.raw_interfaces.length, ...data);
        })
        .catch(error => {
          console.error('Error fetching data:', error); // Handle any errors during the fetch operation
        });

      fetch(this.jobs_url)
        .then(response => {
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
          return response.json(); // Parse the response body as JSON
        })
        .then(data => {
          for (const key in this.jobs_by_interface) {
            delete this.jobs_by_interface[key];
          }

          Object.assign(this.jobs_by_interface, data);
        })
        .catch(error => {
          console.error('Error fetching data:', error); // Handle any errors during the fetch operation
        });
    },

    set_view(view) {
      this.view = view;
      this.save_settings();
    },

    reset_columns() {
      this.columns.splice(0, this.columns.length, ...this.default_columns);
      //this.view = 'conns';
      this.save_settings();
    },

    add_column(col) {
      this.columns.push(col);
      this.save_settings();
    },

    rm_column_idx(idx) {
      this.columns.splice(idx, 1);
      this.save_settings();
    },

    save_settings() {
      let col_str = this.columns.join(';');
      localStorage.setItem('columns', col_str);
      localStorage.setItem('view', this.view);
    },

    onQuery(query) {
      this.query = query;
      /*
      this.$nextTick()
        .then(()=>this.search_columns.forEach(c => this.add_column(c)));
      */
    },

    fmt_conn(c){
      if (c.length == 2) {
        return c.join(':');
      }

      return c;
    },
  },

  mounted(){
    this.load_data();
    this.refresh_timer = setInterval(() => {this.refresh()}, this.refresh_interval_seconds*1000);

    let stored_cols = localStorage.getItem('columns') || '';

    if (stored_cols != '') {
      this.columns.splice(0, this.columns.length, ...stored_cols.split(';'));
    }

    let stored_view = localStorage.getItem('view') || '';
    if (stored_view != '') {
      this.view = stored_view;
    }

  },

});

})();
