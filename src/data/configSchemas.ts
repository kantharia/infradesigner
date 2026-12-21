import { parseCustomKv, parseCustomSections } from './appearance';

export type FieldType = 'text' | 'textarea' | 'number' | 'select' | 'toggle';

export interface ConfigField {
  key: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  options?: string[];
  optionLabels?: Record<string, string>;
  defaultValue: string;
}

const env: ConfigField = {
  key: 'environment',
  label: 'Environment',
  type: 'select',
  options: ['dev', 'staging', 'prod'],
  defaultValue: 'dev',
};

const owner: ConfigField = {
  key: 'owner',
  label: 'Owner',
  type: 'text',
  placeholder: 'Team or person',
  defaultValue: '',
};

function t(key: string, label: string, placeholder = '', defaultValue = ''): ConfigField {
  return { key, label, type: 'text', placeholder, defaultValue };
}

function n(key: string, label: string, defaultValue = ''): ConfigField {
  return { key, label, type: 'number', placeholder: defaultValue, defaultValue };
}

function s(key: string, label: string, options: string[], defaultValue: string): ConfigField {
  return { key, label, type: 'select', options, defaultValue };
}

function b(key: string, label: string, defaultValue = 'false'): ConfigField {
  return { key, label, type: 'toggle', defaultValue };
}

const portField: ConfigField = {
  key: 'port',
  label: 'Port',
  type: 'text',
  placeholder: 'e.g. 8080',
  defaultValue: '',
};

const COMMON: ConfigField[] = [env, owner, portField];

const SCHEMAS: Record<string, ConfigField[]> = {
  internet: [
    s('provider', 'Provider', ['Public internet', 'Private WAN', 'Partner'], 'Public internet'),
    t('bandwidth', 'Bandwidth', 'e.g. 1 Gbps'),
    b('cdnFronted', 'Behind CDN'),
  ],
  dns: [
    t('zone', 'DNS zone', 'example.com'),
    s('recordType', 'Primary record', ['A', 'AAAA', 'CNAME', 'MX'], 'A'),
    t('ttl', 'TTL (seconds)', '300', '300'),
    s('provider', 'Provider', ['Cloud DNS', 'Route53', 'Cloudflare', 'Bind'], 'Cloud DNS'),
  ],
  'load-balancer': [
    s('algorithm', 'Algorithm', ['round-robin', 'least-connections', 'ip-hash'], 'round-robin'),
    t('listenPort', 'Listen port', '443', '443'),
    s('protocol', 'Protocol', ['HTTP', 'HTTPS', 'TCP', 'UDP'], 'HTTPS'),
    b('healthChecks', 'Health checks', 'true'),
  ],
  'api-gateway': [
    s('technology', 'Technology', ['APISIX', 'Kong', 'Amazon API Gateway', 'NGINX'], ''),
    t('basePath', 'Base path', '/api/v1', '/api'),
    s('auth', 'Auth', ['none', 'API key', 'JWT', 'mTLS'], 'JWT'),
    n('rateLimit', 'Rate limit (rpm)', '1000'),
    b('cors', 'CORS enabled', 'true'),
  ],
  apisix: [
    t('adminPort', 'Admin port', '9180', '9180'),
    t('etcdHost', 'etcd endpoints', 'http://etcd:2379'),
    t('routes', 'Routes / upstream', '/api/* -> backend'),
    s('auth', 'Plugin auth', ['none', 'key-auth', 'jwt-auth', 'openid-connect'], 'jwt-auth'),
    b('tls', 'TLS enabled', 'true'),
  ],
  'k8s-ingress': [
    s('ingressClass', 'Ingress class', ['nginx', 'apisix', 'traefik', 'alb', 'istio'], 'nginx'),
    t('host', 'Host', 'api.example.com'),
    t('path', 'Path', '/'),
    b('tls', 'TLS secret', 'true'),
  ],
  'reverse-proxy': [
    s('technology', 'Technology', ['Nginx', 'Envoy', 'HAProxy', 'Traefik'], ''),
    t('upstream', 'Upstream', 'http://service:8080'),
    s('tls', 'TLS', ['passthrough', 'terminate', 'none'], 'terminate'),
    t('timeout', 'Timeout', '30s', '30s'),
  ],
  firewall: [
    s('direction', 'Direction', ['inbound', 'outbound', 'both'], 'inbound'),
    t('allowPorts', 'Allow ports', '80, 443'),
    t('denyCidrs', 'Deny CIDRs'),
    b('stateful', 'Stateful', 'true'),
  ],
  waf: [
    s('technology', 'Technology', ['Cloudflare', 'AWS WAF', 'ModSecurity'], ''),
    s('mode', 'Mode', ['detect', 'block'], 'block'),
    t('ruleset', 'Ruleset', 'OWASP CRS'),
    b('botProtection', 'Bot protection', 'true'),
  ],
  vm: [
    t('os', 'OS', 'Ubuntu 24.04'),
    n('vcpu', 'vCPU', '2'),
    t('memory', 'Memory', '8 GiB', '8 GiB'),
    t('disk', 'Disk', '50 GiB SSD'),
  ],
  'physical-server': [
    t('cpu', 'CPU', 'e.g. 32 cores'),
    t('memory', 'Memory', '256 GiB'),
    t('rack', 'Rack / location'),
    s('raid', 'RAID', ['none', 'RAID1', 'RAID10', 'RAID6'], 'RAID10'),
  ],
  'k8s-cluster': [
    t('version', 'Kubernetes version', '1.31'),
    s('distro', 'Distro', ['EKS', 'GKE', 'AKS', 'k3s', 'kubeadm'], 'kubeadm'),
    n('nodeCount', 'Node count', '3'),
    b('autoscaling', 'Cluster autoscaler'),
  ],
  'k8s-namespace': [
    t('namespace', 'Namespace', 'production'),
    t('cpuQuota', 'CPU quota', '16 cores'),
    t('memQuota', 'Memory quota', '32 GiB'),
    b('networkPolicy', 'NetworkPolicy', 'true'),
  ],
  'k8s-node': [
    s('role', 'Role', ['worker', 'control-plane'], 'worker'),
    t('instanceType', 'Instance type', 'm6i.large'),
    t('zone', 'Availability zone'),
  ],
  'k8s-deployment': [
    t('image', 'Image', 'ghcr.io/org/app:latest'),
    n('replicas', 'Replicas', '3'),
    s('strategy', 'Strategy', ['RollingUpdate', 'Recreate'], 'RollingUpdate'),
    t('namespace', 'Namespace', 'default'),
  ],
  'k8s-pod': [
    t('image', 'Container image', 'nginx:alpine'),
    s('restartPolicy', 'Restart policy', ['Always', 'OnFailure', 'Never'], 'Always'),
    t('serviceAccount', 'ServiceAccount', 'default'),
  ],
  'k8s-service': [
    s('serviceType', 'Service type', ['ClusterIP', 'NodePort', 'LoadBalancer', 'ExternalName'], 'ClusterIP'),
    t('targetPort', 'Target port', '8080'),
    t('selector', 'Selector', 'app=api'),
  ],
  'docker-host': [
    t('engineVersion', 'Docker version', '27.x'),
    s('networkDriver', 'Network driver', ['bridge', 'overlay', 'host'], 'bridge'),
    t('storageDriver', 'Storage driver', 'overlay2', 'overlay2'),
  ],
  'docker-compose': [
    t('composeFile', 'Compose file', 'docker-compose.yml', 'docker-compose.yml'),
    t('projectName', 'Project name', 'stack'),
    t('network', 'Network', 'app-net'),
  ],
  'docker-container': [
    t('image', 'Image', 'node:22-alpine'),
    t('network', 'Network', 'app-net'),
    s('restart', 'Restart policy', ['unless-stopped', 'always', 'on-failure', 'no'], 'unless-stopped'),
    t('volumes', 'Volumes', './data:/data'),
  ],
  container: [
    t('image', 'Image', 'ghcr.io/org/app:tag'),
    n('cpuLimit', 'CPU limit (m)', '500'),
    t('memoryLimit', 'Memory limit', '512Mi', '512Mi'),
    n('replicas', 'Replicas', '1'),
  ],
  pm2: [
    t('script', 'Entry script', 'dist/index.js'),
    s('execMode', 'Exec mode', ['cluster', 'fork'], 'cluster'),
    t('instances', 'Instances', 'max', 'max'),
    t('maxMemory', 'Max memory restart', '512M', '512M'),
    b('watch', 'Watch files'),
  ],
  frontend: [
    s('framework', 'Framework', ['React', 'Vue', 'Angular', 'Svelte', 'Next.js'], 'React'),
    t('publicUrl', 'Public URL', 'https://app.example.com'),
    s('hosting', 'Hosting', ['CDN', 'Nginx', 'Object storage', 'App platform'], 'CDN'),
  ],
  service: [
    t('serviceName', 'Service name', 'api-service'),
    s('protocol', 'Protocol', ['HTTP', 'HTTPS', 'gRPC', 'GraphQL', 'TCP'], 'HTTP'),
    n('replicas', 'Replicas', '2'),
    t('healthPath', 'Health path', '/health', '/health'),
  ],
  'backend-svc': [
    s('language', 'Language', ['Go', 'TypeScript', 'Python', 'Java', 'Rust'], 'TypeScript'),
    t('listenPort', 'Port', '8080', '8080'),
    n('replicas', 'Replicas', '2'),
    t('healthPath', 'Health path', '/health', '/health'),
  ],
  microservice: [
    t('serviceName', 'Service name'),
    s('protocol', 'Protocol', ['HTTP', 'gRPC', 'GraphQL'], 'HTTP'),
    n('replicas', 'Replicas', '2'),
    b('circuitBreaker', 'Circuit breaker'),
  ],
  worker: [
    t('queue', 'Consumes from'),
    n('concurrency', 'Concurrency', '4'),
    s('runtime', 'Runtime', ['container', 'VM', 'serverless'], 'container'),
  ],
  rdb: [
    s('engine', 'Engine', ['PostgreSQL', 'MySQL', 'SQL Server', 'MariaDB'], 'PostgreSQL'),
    t('version', 'Version', '16'),
    t('storage', 'Storage', '100 GiB'),
    b('multiAz', 'Multi-AZ'),
  ],
  nosql: [
    s('engine', 'Engine', ['MongoDB', 'DynamoDB', 'Cassandra', 'Redis', 'Neo4j'], 'MongoDB'),
    t('consistency', 'Consistency', 'eventual'),
    t('storage', 'Storage'),
  ],
  cache: [
    s('engine', 'Engine', ['Redis', 'Memcached', 'KeyDB'], 'Redis'),
    t('eviction', 'Eviction', 'allkeys-lru', 'allkeys-lru'),
    t('memory', 'Memory', '4 GiB', '4 GiB'),
    b('clustered', 'Clustered'),
  ],
  kafka: [
    t('brokers', 'Bootstrap brokers', 'kafka:9092'),
    t('topic', 'Topics', 'events, orders'),
    n('partitions', 'Partitions', '6'),
    n('replicationFactor', 'Replication factor', '3'),
    t('retention', 'Retention', '7d', '7d'),
  ],
  rabbitmq: [
    t('vhost', 'Virtual host', '/', '/'),
    t('exchange', 'Exchange', 'app.events'),
    t('queue', 'Queue', 'jobs'),
    t('managementPort', 'Management port', '15672', '15672'),
    b('durable', 'Durable', 'true'),
  ],
  queue: [
    s('engine', 'Engine', ['Kafka', 'RabbitMQ', 'SQS', 'NATS', 'Pub/Sub'], 'Kafka'),
    t('topic', 'Topic / queue name'),
    n('partitions', 'Partitions', '3'),
    b('persistent', 'Persistent', 'true'),
  ],
  etcd: [
    n('clusterSize', 'Cluster nodes', '3'),
    t('peerPort', 'Peer port', '2380', '2380'),
    t('prefix', 'Key prefix', '/apisix'),
    b('tls', 'mTLS enabled', 'true'),
  ],
  'object-storage': [
    s('provider', 'Provider', ['S3', 'GCS', 'Azure Blob', 'MinIO'], 'S3'),
    t('bucket', 'Bucket name'),
    s('access', 'Access', ['private', 'public-read'], 'private'),
    b('versioning', 'Versioning'),
  ],
  identity: [
    s('technology', 'Technology', ['Keycloak', 'Auth0', 'Okta', 'Cognito'], ''),
    s('protocol', 'Protocol', ['OIDC', 'SAML', 'LDAP'], 'OIDC'),
    t('issuer', 'Issuer URL'),
    s('mfa', 'MFA', ['optional', 'required', 'off'], 'optional'),
  ],
  secrets: [
    s('backend', 'Backend', ['Vault', 'AWS SM', 'GCP SM', 'Azure KV'], 'Vault'),
    t('path', 'Secrets path', 'secret/app'),
    b('rotation', 'Auto rotation'),
  ],
  'otel-collector': [
    s('mode', 'Deployment mode', ['Gateway', 'Agent', 'Sidecar'], 'Gateway'),
    t('receivers', 'Receivers', 'OTLP gRPC :4317, HTTP :4318'),
    t('exporters', 'Exporters', 'Prometheus, Loki, Tempo'),
    s('sampling', 'Sampling', ['always', 'probabilistic', 'tail'], 'tail'),
  ],
  grafana: [
    t('datasources', 'Datasources', 'Prometheus, Loki, Tempo'),
    t('org', 'Organization', 'Main Org.'),
    s('auth', 'Auth', ['Local', 'OIDC', 'OAuth', 'LDAP'], 'OIDC'),
    b('alerting', 'Unified alerting', 'true'),
  ],
  prometheus: [
    t('scrapeInterval', 'Scrape interval', '15s', '15s'),
    t('retention', 'Retention', '15d', '15d'),
    t('storage', 'TSDB storage', '100 GiB'),
    b('remoteWrite', 'Remote write'),
  ],
  loki: [
    t('retention', 'Retention', '30d', '30d'),
    s('storageBackend', 'Storage backend', ['S3', 'GCS', 'Filesystem', 'MinIO'], 'S3'),
    b('structured', 'Structured logs', 'true'),
  ],
  tempo: [
    t('retention', 'Retention', '7d', '7d'),
    s('storageBackend', 'Storage backend', ['S3', 'GCS', 'Local'], 'S3'),
    t('otlpPort', 'OTLP receiver port', '4317', '4317'),
  ],
  jaeger: [
    t('uiPort', 'UI port', '16686', '16686'),
    s('storage', 'Storage', ['Elasticsearch', 'OpenSearch', 'Badger', 'Memory'], 'Elasticsearch'),
    s('sampling', 'Sampling', ['probabilistic', 'ratelimiting', 'const'], 'probabilistic'),
  ],
  elk: [
    s('engine', 'Engine', ['Elasticsearch', 'OpenSearch'], 'Elasticsearch'),
    t('kibanaPort', 'Kibana / Dashboards port', '5601', '5601'),
    t('retention', 'ILM retention', '30d', '30d'),
    n('nodes', 'Cluster nodes', '3'),
  ],
  alertmanager: [
    t('receivers', 'Receivers', 'Slack, PagerDuty, Email'),
    t('groupWait', 'Group wait', '30s', '30s'),
    t('repeatInterval', 'Repeat interval', '4h', '4h'),
    b('ha', 'HA cluster'),
  ],
  monitoring: [
    s('stack', 'Stack', ['Prometheus', 'Datadog', 'CloudWatch', 'Grafana Cloud'], 'Prometheus'),
    t('scrapeInterval', 'Scrape interval', '15s', '15s'),
    t('retention', 'Retention', '15d', '15d'),
  ],
  logging: [
    s('stack', 'Stack', ['Loki', 'ELK', 'CloudWatch', 'Datadog'], 'Loki'),
    t('retention', 'Retention', '30d', '30d'),
    b('structured', 'Structured logs', 'true'),
  ],
  tracing: [
    s('stack', 'Stack', ['Tempo', 'Jaeger', 'Zipkin', 'Honeycomb'], 'Tempo'),
    s('sampling', 'Sampling', ['always', 'probabilistic', 'tail'], 'probabilistic'),
    t('sampleRate', 'Sample rate', '0.1', '0.1'),
  ],
  'text-label': [
    s('fontSize', 'Font size', ['12', '14', '16', '20', '24', '32'], '16'),
    s('fontWeight', 'Font weight', ['normal', 'medium', 'semibold', 'bold'], 'semibold'),
    b('showBorder', 'Show border', 'false'),
  ],
  boundary: [
    t('caption', 'Caption', 'e.g. DMZ / VPC / Availability zone'),
    n('dotSize', 'Dot size (px)', '3'),
  ],
  custom: [],
};

export const APPEARANCE_FIELDS: ConfigField[] = [
  s('accent', 'Accent colour', ['default', 'networking', 'compute', 'application', 'data', 'security', 'observability'], 'default'),
];

export const COMPUTE_FIELDS: ConfigField[] = [
  n('vmCount', 'No. of VMs', '1'),
  t('os', 'OS', 'Ubuntu'),
  t('osVersion', 'OS version', '24.04'),
  t('vcpu', 'vCPU', '2'),
  t('memory', 'RAM', '8 GiB', '8 GiB'),
  t('disk', 'Storage', '50 GiB SSD'),
];

const COMPUTE_FIELD_KEYS = new Set(COMPUTE_FIELDS.map((f) => f.key));

const DEFAULT_COMPUTE_TYPES = new Set(['vm', 'physical-server', 'k8s-node', 'container']);

export function isComputeEnabled(
  componentId: string,
  config: Record<string, string> | undefined,
): boolean {
  const raw = config?.isCompute;
  if (raw === 'true') return true;
  if (raw === 'false') return false;
  return DEFAULT_COMPUTE_TYPES.has(componentId);
}

export function getConfigFields(componentId: string, config?: Record<string, string>): ConfigField[] {
  const base = componentId === 'text-label' ? [] : COMMON;
  const fields = [...base, ...(SCHEMAS[componentId] ?? [t('notesExtra', 'Notes')])];
  if (!isComputeEnabled(componentId, config)) return fields;
  return fields.filter((f) => !COMPUTE_FIELD_KEYS.has(f.key));
}

export function emptyConfig(): Record<string, string> {
  return {};
}

export interface PropertyChip {
  key: string;
  text: string;
}

const HIDDEN_CHIP_KEYS = new Set([
  'accent',
  'fillColor',
  'fillOpacity',
  'dotColor',
  'dotSize',
  'iconName',
  'customKv',
  'customSections',
  'typeLabel',
  'fontSize',
  'fontWeight',
  'showBorder',
]);

export function visibleNodeProperties(
  componentId: string,
  config: Record<string, string> | undefined,
  notes: string | undefined,
): PropertyChip[] {
  const chips: PropertyChip[] = [];
  const cfg = config ?? {};

  for (const field of [...APPEARANCE_FIELDS, ...getConfigFields(componentId, cfg)]) {
    if (HIDDEN_CHIP_KEYS.has(field.key)) continue;
    const raw = (cfg[field.key] ?? '').trim();
    if (!raw) continue;
    if (field.type === 'toggle') {
      if (raw === 'true') chips.push({ key: field.key, text: field.label });
      continue;
    }
    chips.push({ key: field.key, text: `${field.label}: ${raw}` });
  }

  for (const row of parseCustomKv(cfg.customKv)) {
    chips.push({ key: `kv-${row.key}`, text: `${row.key}: ${row.value}` });
  }

  for (const section of parseCustomSections(cfg.customSections)) {
    const prefix = section.title.trim() ? `${section.title.trim()} · ` : '';
    for (const row of section.items) {
      chips.push({
        key: `sec-${section.id}-${row.key}`,
        text: `${prefix}${row.key}: ${row.value}`,
      });
    }
  }

  if (isComputeEnabled(componentId, cfg)) {
    for (const field of COMPUTE_FIELDS) {
      const raw = (cfg[field.key] ?? '').trim();
      if (raw) chips.push({ key: field.key, text: `${field.label}: ${raw}` });
    }
    for (const row of parseCustomKv(cfg.computeExtraStorage)) {
      chips.push({ key: `stor-${row.key}`, text: `${row.key}: ${row.value}` });
    }
  }

  const note = (notes ?? '').trim();
  if (note) {
    chips.push({ key: 'notes', text: note });
  }

  return chips;
}
