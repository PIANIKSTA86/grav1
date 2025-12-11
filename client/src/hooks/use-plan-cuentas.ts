// hooks/use-plan-cuentas.ts
import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/auth-context';

export interface Cuenta {
  id: string;
  suscriptorId: string;
  esPlantilla: boolean;
  codigo: string;
  nombre: string;
  tipo: string;
  naturaleza: string | null;
  nivel: number;
  categoriaNivel: string | null;
  ruta: string | null;
  rutaCodigo: string | null;
  padreId: string | null;
  registraTercero: boolean;
  requiereCentroCosto: boolean;
  requierePresupuesto: boolean;
  niifCategoriaId: string | null;
  pucCategoriaId: string | null;
  activo: boolean;
  fechaCreacion: string;
  fechaActualizacion: string;
  hijos?: Cuenta[];
}

interface UsePlanCuentasReturn {
  cuentas: Cuenta[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

// Función para construir el árbol jerárquico usando ruta_codigo
function buildTree(lista: Cuenta[]): Cuenta[] {
  console.log("🔧 buildTree: lista.length =", lista.length);
  const map: { [key: string]: Cuenta } = {};
  const roots: Cuenta[] = [];

  lista.forEach(item => {
    map[item.id] = { ...item, hijos: [] };
  });

  // Crear un map por ruta_codigo para encontrar padres
  const rutaMap: { [key: string]: Cuenta } = {};
  lista.forEach(item => {
    if (item.rutaCodigo) {
      rutaMap[item.rutaCodigo] = map[item.id];
    }
  });

  lista.forEach(item => {
    if (item.rutaCodigo) {
      const parts = item.rutaCodigo.split(' > ');
      if (parts.length > 1) {
        // Remover el último elemento para obtener la ruta del padre
        parts.pop();
        const padreRuta = parts.join(' > ');
        const padre = rutaMap[padreRuta];
        if (padre) {
          padre.hijos!.push(map[item.id]);
          console.log(`✅ ${item.nombre} agregado como hijo de ${padre.nombre}`);
        } else {
          console.log(`❌ Padre no encontrado para ${item.nombre} via ruta: ${padreRuta}`);
          roots.push(map[item.id]);
        }
      } else {
        // Es raíz
        roots.push(map[item.id]);
        console.log(`🌱 ${item.nombre} agregado como raíz`);
      }
    } else {
      roots.push(map[item.id]);
      console.log(`🌱 ${item.nombre} agregado como raíz (sin ruta)`);
    }
  });

  console.log("🌳 Árbol construido: roots.length =", roots.length);
  roots.forEach((r, i) => {
    console.log(`  Raíz ${i}: ${r.nombre} - ${r.hijos?.length || 0} hijos`);
  });

  return roots;
}

export function usePlanCuentas(): UsePlanCuentasReturn {
  const { user } = useAuth();
  const [cuentas, setCuentas] = useState<Cuenta[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPlanCuentas = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const response = await fetch('/api/plan-cuentas?t=' + Date.now(), {
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();

      if (data.ok) {
        const planCuentas = data.plan_cuentas || [];
        const tree = buildTree(planCuentas);
        setCuentas(tree);
      } else {
        throw new Error(data.mensaje || 'Error al obtener el plan de cuentas');
      }
    } catch (err) {
      console.error('Error fetching plan de cuentas:', err);
      setError(err instanceof Error ? err.message : 'Error desconocido');
      setCuentas([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlanCuentas();
  }, [user]);

  return {
    cuentas,
    loading,
    error,
    refetch: fetchPlanCuentas
  };
}