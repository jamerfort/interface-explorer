(function(){
let name = 'IeProcessConnsTable';
let template = `<table class="process-conns">
    <thead>
      <tr>
        <th class="interface-status"></th>
        <th>Process</th>
      </tr>
    </thead>
    <tbody>
      <template v-for="interface in sorted_interfaces">
        <template v-if="interface.Type == 'Process'">
          <tr>
            <td
              :class="'interface-status enabled-' + interface.Enabled"
              :title="interface.Enabled == '1' ? 'Interface: Enabled' : 'Interface: Disabled'"
            ></td>
            <td :class="'enabled-' + interface.Enabled">{{interface.Name}}</td>
          </tr>
        </template>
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
  },

  methods: {
  },
});

})();
