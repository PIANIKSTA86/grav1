import React, { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { CheckCircle, ArrowRight, ArrowLeft, Building2, User } from "lucide-react";
import { useAuth } from "@/contexts/auth-context";

interface SuscriptorData {
  nombre: string;
  nit: string;
  emailContacto: string;
  direccion: string;
  telefono: string;
}

interface UserData {
  nombre: string;
  apellido: string;
  email: string;
  nit: string;
  password: string;
}

export default function Onboarding() {
  const { register, login } = useAuth();
  const [, setLocation] = useLocation();

  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);

  const [suscriptorData, setSuscriptorData] = useState<SuscriptorData>({
    nombre: "",
    nit: "",
    emailContacto: "",
    direccion: "",
    telefono: "",
  });

  const [userData, setUserData] = useState<UserData>({
    nombre: "",
    apellido: "",
    email: "",
    nit: "",
    password: "",
  });

  const [createdSuscriptorId, setCreatedSuscriptorId] = useState<string | null>(null);

  const steps = [
    { id: 1, title: "Información de la Copropiedad", icon: Building2 },
    { id: 2, title: "Información del Administrador", icon: User },
    { id: 3, title: "Confirmación", icon: CheckCircle },
  ];

  const handleSuscriptorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await fetch('/api/suscriptores', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(suscriptorData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Error creando suscriptor');
      }

      const data = await response.json();
      console.log("Suscriptor creado:", data);
      console.log("ID del suscriptor:", data.suscriptor?.id);
      setCreatedSuscriptorId(data.suscriptor.id);
      setCurrentStep(2);

      alert("¡Excelente! Copropiedad creada exitosamente. Ahora registra tu información.");
    } catch (error) {
      alert("Error: " + (error instanceof Error ? error.message : "Error desconocido"));
    } finally {
      setIsLoading(false);
    }
  };

  const handleUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Form submitted, createdSuscriptorId:", createdSuscriptorId);
    if (!createdSuscriptorId) {
      console.log("No suscriptorId, returning");
      return;
    }

    // Validar que el NIT del usuario no sea igual al de la copropiedad
    if (userData.nit === suscriptorData.nit) {
      alert("El NIT del usuario no puede ser igual al NIT de la copropiedad");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    try {
      console.log("🔐 Registering user with data:", {
        ...userData,
        suscriptorId: createdSuscriptorId,
      });
      await register({
        ...userData,
        suscriptorId: createdSuscriptorId,
      });

      // Login automático después del registro
      console.log("🔑 Logging in with:", suscriptorData.nit, userData.nit, userData.password);
      await login(suscriptorData.nit, userData.nit, userData.password);

      setCurrentStep(3);

      alert("¡Bienvenido a Grav! Tu cuenta ha sido creada y has iniciado sesión.");

      // Redirigir al dashboard después de un breve delay
      setTimeout(() => {
        setLocation("/");
      }, 2000);
    } catch (error) {
      alert("Error en registro: " + (error instanceof Error ? error.message : "Error desconocido"));
    } finally {
      setIsLoading(false);
    }
  };

  const renderStep1 = () => (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Building2 className="h-5 w-5" />
          Información de la Copropiedad
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSuscriptorSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <Label htmlFor="nombre">Nombre de la Copropiedad *</Label>
              <Input
                id="nombre"
                value={suscriptorData.nombre}
                onChange={(e) => setSuscriptorData(prev => ({ ...prev, nombre: e.target.value }))}
                required
                placeholder="Ej: Edificio Torres del Parque"
              />
            </div>
            <div>
              <Label htmlFor="nit">NIT *</Label>
              <Input
                id="nit"
                value={suscriptorData.nit}
                onChange={(e) => setSuscriptorData(prev => ({ ...prev, nit: e.target.value }))}
                required
                placeholder="Ej: 900123456-7"
              />
            </div>
            <div>
              <Label htmlFor="telefono">Teléfono</Label>
              <Input
                id="telefono"
                value={suscriptorData.telefono}
                onChange={(e) => setSuscriptorData(prev => ({ ...prev, telefono: e.target.value }))}
                placeholder="Ej: 601 234 5678"
              />
            </div>
            <div className="md:col-span-2">
              <Label htmlFor="emailContacto">Email de Contacto</Label>
              <Input
                id="emailContacto"
                type="email"
                value={suscriptorData.emailContacto}
                onChange={(e) => setSuscriptorData(prev => ({ ...prev, emailContacto: e.target.value }))}
                placeholder="Ej: admin@torresdelparque.com"
              />
            </div>
            <div className="md:col-span-2">
              <Label htmlFor="direccion">Dirección</Label>
              <Input
                id="direccion"
                value={suscriptorData.direccion}
                onChange={(e) => setSuscriptorData(prev => ({ ...prev, direccion: e.target.value }))}
                placeholder="Ej: Cra 5 # 26-00, Bogotá"
              />
            </div>
          </div>
          <div className="flex justify-end">
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Creando..." : "Siguiente"}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );

  const renderStep2 = () => (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <User className="h-5 w-5" />
          Información del Administrador
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleUserSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="user-nombre">Nombre *</Label>
              <Input
                id="user-nombre"
                value={userData.nombre}
                onChange={(e) => setUserData(prev => ({ ...prev, nombre: e.target.value }))}
                required
                placeholder="Ej: Juan"
              />
            </div>
            <div>
              <Label htmlFor="apellido">Apellido *</Label>
              <Input
                id="apellido"
                value={userData.apellido}
                onChange={(e) => setUserData(prev => ({ ...prev, apellido: e.target.value }))}
                required
                placeholder="Ej: Pérez"
              />
            </div>
            <div className="md:col-span-2">
              <Label htmlFor="user-email">Email *</Label>
              <Input
                id="user-email"
                type="email"
                value={userData.email}
                onChange={(e) => setUserData(prev => ({ ...prev, email: e.target.value }))}
                required
                placeholder="Ej: juan.perez@email.com"
              />
            </div>
            <div>
              <Label htmlFor="user-nit">NIT *</Label>
              <Input
                id="user-nit"
                value={userData.nit}
                onChange={(e) => setUserData(prev => ({ ...prev, nit: e.target.value }))}
                required
                placeholder="Ej: 1234567890"
              />
            </div>
            <div>
              <Label htmlFor="password">Contraseña *</Label>
              <Input
                id="password"
                type="password"
                value={userData.password}
                onChange={(e) => setUserData(prev => ({ ...prev, password: e.target.value }))}
                required
                placeholder="Mínimo 6 caracteres"
                minLength={6}
              />
            </div>
          </div>
          <div className="flex justify-between">
            <Button
              type="button"
              variant="outline"
              onClick={() => setCurrentStep(1)}
              disabled={isLoading}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Atrás
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Registrando..." : "Crear Cuenta"}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );

  const renderStep3 = () => (
    <Card className="w-full max-w-2xl mx-auto">
      <CardContent className="pt-6">
        <div className="text-center space-y-4">
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto" />
          <h2 className="text-2xl font-semibold">¡Registro Completado!</h2>
          <p className="text-muted-foreground">
            Tu copropiedad y cuenta han sido creadas exitosamente.
            Serás redirigido al dashboard en unos segundos...
          </p>
          <div className="space-y-2">
            <p className="text-sm"><strong>Copropiedad:</strong> {suscriptorData.nombre}</p>
            <p className="text-sm"><strong>Usuario:</strong> {userData.nombre} {userData.apellido}</p>
            <p className="text-sm"><strong>Email:</strong> {userData.email}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Bienvenido a Grav
          </h1>
          <p className="text-lg text-muted-foreground">
            Crea tu copropiedad y comienza a gestionar tus finanzas
          </p>
        </div>

        {/* Progress */}
        <div className="w-full max-w-2xl mx-auto">
          <div className="flex justify-between mb-2">
            {steps.map((step) => (
              <div
                key={step.id}
                className={`flex items-center gap-2 ${
                  step.id <= currentStep ? 'text-blue-600' : 'text-gray-400'
                }`}
              >
                <step.icon className="h-5 w-5" />
                <span className="text-sm font-medium">{step.title}</span>
              </div>
            ))}
          </div>
          <Progress value={(currentStep / steps.length) * 100} className="h-2" />
        </div>

        {/* Steps */}
        {currentStep === 1 && renderStep1()}
        {currentStep === 2 && renderStep2()}
        {currentStep === 3 && renderStep3()}
      </div>
    </div>
  );
}