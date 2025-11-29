(function(){
let name = 'IeServiceConnsTable';
let template = `<table class="service-conns">
    <thead>
      <tr>
        <th class="remote">External</th>
        <th class="remote"></th>
        <th class="spacer"></th>
        <th>Local</th>
        <th></th>
        <th class="conn-status"></th>
        <th>Service</th>
        <th class="interface-status"></th>
      </tr>
    </thead>
    <tbody>
      <template v-for="interface in interfaces_with_conns">
        <tr v-for="conn, idx in interface.conns" :class="'status-' + conn.status + ' enabled-' + interface.Enabled">

          <template v-if="conn.status == 'ESTABLISHED'">
            <!-- ESTABLISHED Connection Info -->
            <td class="remote remote-host">{{conn.remote_host}}</td>
            <td class="remote remote-port">{{conn.remote_port}}</td>
          </template>
          <template v-else>
            <!-- non-ESTABLISHED Connection Info (Empty) -->
            <td class="remote remote-host empty"></td>
            <td class="remote remote-port empty"></td>
          </template>

          <td class="spacer" :title="conn.status"></td>
          <td class="local-host">{{conn.local_host || interface.LocalInterface}}</td>
          <td class="local-port">{{conn.local_port || interface.Port? ':'+interface.Port : ''}}</td>
          <td :class="'conn-status status-' + conn.status" :title="'Connection: ' + conn.status"></td>
          <td v-if="idx == 0" :rowspan="interface.conns.length" class="interface" :class="'enabled-'+interface.Enabled">{{interface.Name}}</td>
          <td
            :class="'interface-status enabled-' + interface.Enabled"
            :title="interface.Enabled == '1' ? 'Interface: Enabled' : 'Interface: Disabled'"
          ></td>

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
        .filter(i => i.Type == 'Service')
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
                let rport = conn.remote[1];
                conn.remote_port = rport ? ':' + rport : '';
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
