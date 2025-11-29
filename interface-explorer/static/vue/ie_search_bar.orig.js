(function(){
let name = 'IeSearchBar';
let template = `
  <input
    v-model="query"
    autofocus tab-index="1"
    type="text"
    placeholder="Search..."

    @keyup.enter="$emit('query', query_compiled)"
  />
`;


class Query {
  constructor(text) {
    this.search_text = (text||'').toLowerCase().trim();
    this.match_setting_fn = function(name, value) {
      return true;
    };

    // No query, leave match_setting_fn as is, so always match
    if (this.search_text == '') {
      return;
    }

    // Does it match regexp pattern? /query/
    let matches = text.match(/\/(.*)\/([a-z]*)/);
    if (matches) {
      let [_, q, flags] = matches;
      let regex = new RegExp(q, flags);

      this.match_setting_fn = function(name, value){
        return (
          regex.test(name) ||
          regex.test(value) ||
          regex.test(name+'='+value)
        );
      };
      return;
    }

    // String match
    this.match_setting_fn = function(name, value) {
      name = (name||'').toLowerCase().trim();
      value = (value||'').toLowerCase().trim();

      return (
        name.includes(this.search_text) ||
        value.includes(this.search_text) ||
        (name+'='+value).includes(this.search_text)
      );
    };
  }

  matches(_interface){
    // If no search query, return an empty array.
    // This will cause a match, but not add columns.
    if (!this.search_text) {
      return [];
    }

    let keys = Object.keys(_interface);

    let matches =  Object.keys(_interface)
      .map(k => ({name: k, value: _interface[k]}))
      .filter(setting => {
        if (Array.isArray(setting.value)) {
          return setting.value
            .map(val => this.match_setting_fn(setting.name, ''+val))
            .filter(match => match)
            .length > 0;
        }
        return this.match_setting_fn(setting.name, ''+setting.value);
      });

    if (matches.length == 0) {
      return null;
    }

    return matches;
  }
}

window.COMPONENTS.push({
  name: name,
  template: template,

  props: [
    'interfaces',
  ],

  emits: [],

  data(){
    return {
      query: '',
    };
  },

  computed: {
    query_compiled(){
      return new Query(this.query || '');
    },
  },

  methods: {
  },
});

})();
