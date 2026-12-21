import {
  Activity,
  AppWindow,
  ArrowLeftRight,
  Bookmark,
  Box,
  Braces,
  Circle,
  Cloud,
  Cog,
  Container,
  Cpu,
  Database,
  DatabaseZap,
  Flag,
  GitFork,
  GitGraph,
  Globe,
  HardDrive,
  Hash,
  Hexagon,
  KeyRound,
  Layers,
  List,
  Lock,
  Monitor,
  Puzzle,
  ScrollText,
  Server,
  Shapes,
  Shield,
  ShieldAlert,
  Sparkles,
  SquareDashed,
  Star,
  Tag,
  Terminal,
  Type,
  Waypoints,
  Workflow,
  Zap,
} from 'lucide-react';

export type ComponentCategory =
  | 'networking'
  | 'compute'
  | 'application'
  | 'data'
  | 'security'
  | 'observability'
  | 'custom';

export interface ComponentDefinition {
  id: string;
  name: string;
  category: ComponentCategory;
  description: string;
  icon: string;           // Lucide icon name
  defaultLabel: string;
}

export const COMPONENT_CATALOGUE: ComponentDefinition[] = [
  // Networking
  { id: 'internet',       name: 'Internet',       category: 'networking',    description: 'Public internet entry point',              icon: 'Globe',          defaultLabel: 'Internet'         },
  { id: 'dns',            name: 'DNS',             category: 'networking',    description: 'Domain name resolution',                   icon: 'Waypoints',      defaultLabel: 'DNS'              },
  { id: 'load-balancer',  name: 'Load Balancer',   category: 'networking',    description: 'Distributes traffic across instances',     icon: 'GitFork',        defaultLabel: 'Load Balancer'    },
  { id: 'api-gateway',    name: 'API Gateway',     category: 'networking',    description: 'Manages and routes API traffic',           icon: 'Layers',         defaultLabel: 'API Gateway'      },
  { id: 'apisix',         name: 'Apache APISIX',   category: 'networking',    description: 'Dynamic cloud-native API gateway',         icon: 'Workflow',       defaultLabel: 'APISIX'           },
  { id: 'k8s-ingress',    name: 'K8s Ingress',     category: 'networking',    description: 'Kubernetes HTTP/S ingress controller',     icon: 'Waypoints',      defaultLabel: 'K8s Ingress'      },
  { id: 'reverse-proxy',  name: 'Reverse Proxy',   category: 'networking',    description: 'Proxies requests to backend services',     icon: 'ArrowLeftRight', defaultLabel: 'Reverse Proxy'    },
  { id: 'firewall',       name: 'Firewall',        category: 'networking',    description: 'Controls inbound and outbound traffic',    icon: 'Shield',         defaultLabel: 'Firewall'         },
  { id: 'waf',            name: 'WAF',             category: 'networking',    description: 'Web application firewall',                 icon: 'ShieldAlert',    defaultLabel: 'WAF'              },
  // Compute
  { id: 'vm',             name: 'Virtual Machine', category: 'compute',       description: 'Virtualised compute instance',             icon: 'Monitor',        defaultLabel: 'VM'               },
  { id: 'physical-server',name: 'Physical Server', category: 'compute',       description: 'Bare metal server',                        icon: 'Server',         defaultLabel: 'Physical Server'  },
  { id: 'k8s-cluster',    name: 'K8s Cluster',     category: 'compute',       description: 'Kubernetes cluster',                       icon: 'Container',      defaultLabel: 'K8s Cluster'      },
  { id: 'k8s-namespace',  name: 'K8s Namespace',   category: 'compute',       description: 'Kubernetes logical namespace',             icon: 'SquareDashed',   defaultLabel: 'K8s Namespace'    },
  { id: 'k8s-node',       name: 'K8s Node',        category: 'compute',       description: 'Kubernetes worker node',                   icon: 'Cpu',            defaultLabel: 'K8s Node'         },
  { id: 'k8s-deployment', name: 'K8s Deployment',  category: 'compute',       description: 'Kubernetes deployment workload',           icon: 'Layers',         defaultLabel: 'K8s Deployment'   },
  { id: 'k8s-pod',        name: 'K8s Pod',         category: 'compute',       description: 'Kubernetes pod',                           icon: 'Box',            defaultLabel: 'K8s Pod'          },
  { id: 'k8s-service',    name: 'K8s Service',     category: 'compute',       description: 'Kubernetes service endpoint',              icon: 'GitFork',        defaultLabel: 'K8s Service'      },
  { id: 'docker-host',    name: 'Docker Host',     category: 'compute',       description: 'Docker engine host',                       icon: 'Container',      defaultLabel: 'Docker Host'      },
  { id: 'docker-compose', name: 'Docker Compose',  category: 'compute',       description: 'Docker Compose multi-container stack',     icon: 'Layers',         defaultLabel: 'Docker Compose'   },
  { id: 'docker-container', name: 'Docker Container', category: 'compute',    description: 'Docker container instance',                icon: 'Box',            defaultLabel: 'Docker Container' },
  { id: 'container',      name: 'Container',       category: 'compute',       description: 'Application container',                    icon: 'Box',            defaultLabel: 'Container'        },
  { id: 'pm2',            name: 'PM2',             category: 'compute',       description: 'PM2 Node.js process manager',              icon: 'Terminal',       defaultLabel: 'PM2'              },
  // Application
  { id: 'frontend',       name: 'Frontend',        category: 'application',   description: 'Web or mobile client application',        icon: 'AppWindow',      defaultLabel: 'Frontend'         },
  { id: 'service',        name: 'Service',         category: 'application',   description: 'Networked application or API service',     icon: 'Server',         defaultLabel: 'Service'          },
  { id: 'backend-svc',    name: 'Backend Service', category: 'application',   description: 'Server-side application service',         icon: 'Braces',         defaultLabel: 'Backend Service'  },
  { id: 'microservice',   name: 'Microservice',    category: 'application',   description: 'Independently deployable service',         icon: 'Puzzle',         defaultLabel: 'Microservice'     },
  { id: 'worker',         name: 'Worker',          category: 'application',   description: 'Background processing service',            icon: 'Cog',            defaultLabel: 'Worker'           },
  // Data
  { id: 'rdb',            name: 'Relational DB',   category: 'data',          description: 'SQL relational database',                  icon: 'Database',       defaultLabel: 'Database'         },
  { id: 'nosql',          name: 'NoSQL Database',  category: 'data',          description: 'Document, key-value or graph store',       icon: 'DatabaseZap',    defaultLabel: 'NoSQL'            },
  { id: 'cache',          name: 'Cache',           category: 'data',          description: 'In-memory caching layer',                  icon: 'Zap',            defaultLabel: 'Cache'            },
  { id: 'kafka',          name: 'Kafka',           category: 'data',          description: 'Apache Kafka event streaming platform',    icon: 'List',           defaultLabel: 'Kafka'            },
  { id: 'rabbitmq',       name: 'RabbitMQ',        category: 'data',          description: 'RabbitMQ AMQP message broker',             icon: 'List',           defaultLabel: 'RabbitMQ'         },
  { id: 'queue',          name: 'Message Queue',   category: 'data',          description: 'Async message broker',                     icon: 'List',           defaultLabel: 'Message Queue'    },
  { id: 'etcd',           name: 'etcd',            category: 'data',          description: 'Distributed key-value config store',       icon: 'Database',       defaultLabel: 'etcd'             },
  { id: 'object-storage', name: 'Object Storage',  category: 'data',          description: 'Blob and file storage',                    icon: 'HardDrive',      defaultLabel: 'Object Storage'   },
  // Security
  { id: 'identity',       name: 'Identity Provider', category: 'security',    description: 'Authentication and identity management',   icon: 'KeyRound',       defaultLabel: 'Identity Provider'},
  { id: 'secrets',        name: 'Secrets Manager', category: 'security',      description: 'Secrets and credential management',        icon: 'Lock',           defaultLabel: 'Secrets Manager'  },
  // Observability
  { id: 'otel-collector', name: 'OTel Collector',  category: 'observability', description: 'OpenTelemetry telemetry collector',        icon: 'Workflow',       defaultLabel: 'OTel Collector'   },
  { id: 'grafana',        name: 'Grafana',         category: 'observability', description: 'Observability dashboards and alerting',    icon: 'Activity',       defaultLabel: 'Grafana'          },
  { id: 'prometheus',     name: 'Prometheus',      category: 'observability', description: 'Time-series metrics & alerting',           icon: 'Activity',       defaultLabel: 'Prometheus'       },
  { id: 'loki',           name: 'Grafana Loki',    category: 'observability', description: 'Log aggregation system',                   icon: 'ScrollText',     defaultLabel: 'Loki'             },
  { id: 'tempo',          name: 'Grafana Tempo',   category: 'observability', description: 'Distributed tracing backend',              icon: 'GitGraph',       defaultLabel: 'Tempo'            },
  { id: 'jaeger',         name: 'Jaeger',          category: 'observability', description: 'End-to-end distributed tracing',           icon: 'GitGraph',       defaultLabel: 'Jaeger'           },
  { id: 'elk',            name: 'ELK / OpenSearch',category: 'observability', description: 'Search, logs & Kibana analytics',          icon: 'ScrollText',     defaultLabel: 'ELK Stack'        },
  { id: 'alertmanager',   name: 'Alertmanager',    category: 'observability', description: 'Alert routing and deduplication',          icon: 'Activity',       defaultLabel: 'Alertmanager'     },
  { id: 'monitoring',     name: 'Monitoring',      category: 'observability', description: 'Metrics collection and alerting',          icon: 'Activity',       defaultLabel: 'Monitoring'       },
  { id: 'logging',        name: 'Logging',         category: 'observability', description: 'Centralised log aggregation',              icon: 'ScrollText',     defaultLabel: 'Logging'          },
  { id: 'tracing',        name: 'Tracing',         category: 'observability', description: 'Distributed request tracing',              icon: 'GitGraph',       defaultLabel: 'Tracing'          },
  { id: 'text-label',     name: 'Text Label',      category: 'custom',        description: 'Free-floating text name or heading',       icon: 'Type',           defaultLabel: 'Text Label'       },
  { id: 'boundary',       name: 'Boundary',        category: 'custom',        description: 'Dotted region to group components',        icon: 'SquareDashed',   defaultLabel: 'Boundary'         },
  { id: 'custom',         name: 'Custom',          category: 'custom',        description: 'Wildcard component with your own icon, colour, and properties', icon: 'Shapes', defaultLabel: 'Custom' },
];

export const CATEGORIES: { id: ComponentCategory; label: string }[] = [
  { id: 'networking',    label: 'Networking'    },
  { id: 'compute',       label: 'Compute'       },
  { id: 'application',   label: 'Application'   },
  { id: 'data',          label: 'Data'          },
  { id: 'security',      label: 'Security'      },
  { id: 'observability', label: 'Observability' },
  { id: 'custom',        label: 'Custom'        },
];

const ICONS: Record<string, typeof Box> = {
  Globe,
  Waypoints,
  GitFork,
  Layers,
  ArrowLeftRight,
  Shield,
  ShieldAlert,
  Monitor,
  Server,
  Container,
  Cpu,
  Box,
  AppWindow,
  Braces,
  Puzzle,
  Cog,
  Database,
  DatabaseZap,
  Zap,
  List,
  HardDrive,
  KeyRound,
  Lock,
  Activity,
  ScrollText,
  GitGraph,
  Bookmark,
  Circle,
  Cloud,
  Flag,
  Hash,
  Hexagon,
  Shapes,
  Sparkles,
  SquareDashed,
  Star,
  Tag,
  Terminal,
  Type,
  Workflow,
};

export function getComponentIcon(name: string): typeof Box {
  return ICONS[name] ?? Box;
}

export const ICON_CHOICES = Object.keys(ICONS).sort();

export function categoryColorVar(category: string): string {
  return `var(--cat-${category})`;
}
