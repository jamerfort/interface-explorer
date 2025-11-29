(function(){
let name = 'IeOperationConnsTable';
let template = `<table class="operation-conns">
    <thead>
      <tr>
        <th class="interface-status"></th>
        <th>Operation</th>
        <th class="conn-status"></th>
        <th>Local</th>
        <th></th>
        <th class="spacer"></th>
        <th class="remote" style="text-align: left">External</th>
        <th class="remote"></th>
      </tr>
    </thead>
    <tbody>
      <template v-for="interface in interfaces_with_conns">
        <tr v-for="conn, idx in interface.conns" :class="'status-' + conn.status + ' enabled-' + interface.Enabled">

          <td
            :class="'interface-status enabled-' + interface.Enabled"
            :title="interface.Enabled == '1' ? 'Interface: Enabled' : 'Interface: Disabled'"
          ></td>
          <td v-if="idx == 0"
            :rowspan="interface.conns.length"
            class="interface"
          >{{interface.Name}}</td>

          <td :class="'conn-status status-' + conn.status" :title="'Connection: ' + conn.status"></td>
          <template v-if="conn.status == 'ESTABLISHED'">
            <!-- ESTABLISHED Connection Info -->
            <td class="local-host">{{conn.local_host}}</td>
            <td class="local-port">{{conn.local_port}}</td>
          </template>
          <template v-else>
            <!-- non-ESTABLISHED Connection Info (Empty) -->
            <td class="local-host empty"></td>
            <td class="local-port empty"></td>
          </template>

          <td class="spacer"></td>
          <td class="remote remote-host">{{conn.remote_host || interface.IPAddress || ''}}</td>
          <td class="remote remote-port">{{conn.remote_port || interface.Port? ':'+interface.Port : ''}}</td>

        </tr>
      </template>
    </tbody>
  </table>
`;

window.COMPONENTS.push({
  name: name,
  template: template,

  props: [
    'interfaces',
    'jobs',
  ],

  emits: [
  ],

  data(){
    return {
    };
  },

  computed: {
    sorted_interfaces(){
      return [...this.interfaces]
        .sort((a,b) => {
          if (a.Name < b.Name) { return -1; }
          if (a.Name > b.Name) { return 1; }
          return 0;
        });
    },

    interfaces_with_conns(){
      return this.sorted_interfaces
        .filter(i => i.Type == 'Operation')
        .map(interface => {

          let jobs = this.jobs[interface.Name] || [];

          if (jobs.length == 0) {
            return {...interface, conns: [{status: 'STOPPED'}]};
          }

          let conns = jobs
            .flatMap(job => {
              if (!job.Connections || job.Connections.length == 0) {
                return [{status: 'STOPPED'}];
              }

              return job.Connections;
            })
            .map(conn => {
              if (conn.remote) {
                conn.remote_host = conn.remote[0] || '';
                conn.remote_port = (':' + conn.local[1]) || '';
              }

              if (conn.local) {
                conn.local_host = conn.local[0] || '';
                conn.local_port = (':' + conn.local[1]) || '';
              }

              return conn;
            });

          return {...interface, conns: conns};

        });
    },
  },

  methods: {
  },
});

})();
