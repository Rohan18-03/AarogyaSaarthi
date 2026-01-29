import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/AuthContext';
import { searchQuerySchema } from '@/lib/validations';
import { useToast } from '@/hooks/use-toast';
import {
  MobileLayout,
  DashboardHeader,
  BottomNav,
  StatCard,
  SectionHeader,
} from '@/components/layout/MobileLayout';
import {
  PillIcon,
  HomeIcon,
  PackageIcon,
  ClipboardListIcon,
  SettingsIcon,
  SearchIcon,
  BellIcon,
  LogOutIcon,
  ChevronRightIcon,
  AlertTriangleIcon,
  CheckCircleIcon,
  PlusIcon,
  BarChartIcon,
  ShoppingCartIcon,
  TrendingUpIcon,
} from '@/components/icons/HealthcareIcons';
import { Download as DownloadIcon, Trash2 as TrashIcon } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

const PharmacyDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<'home' | 'inventory' | 'orders' | 'analytics' | 'profile'>('home');
  const [showUpcomingOrdersModal, setShowUpcomingOrdersModal] = useState(false);
  
  // Inventory items state
  const [inventoryItems, setInventoryItems] = useState<Array<{
    id: number;
    name: string;
    category: string;
    stock: number;
    price: number;
    unit: string;
    description: string;
  }>>([
    { id: 1, name: 'Paracetamol 500mg', category: 'Pain Relief', stock: 150, price: 15, unit: 'strip', description: 'Fever & Pain Relief' },
    { id: 2, name: 'Amoxicillin 250mg', category: 'Antibiotics', stock: 80, price: 45, unit: 'blister', description: 'Antibiotic - Infection Treatment' },
    { id: 3, name: 'Metformin 500mg', category: 'Diabetes', stock: 200, price: 25, unit: 'strip', description: 'Blood Sugar Management' },
    { id: 4, name: 'Omeprazole 20mg', category: 'Antacid', stock: 120, price: 35, unit: 'strip', description: 'Stomach Acid Control' },
    { id: 5, name: 'Cetirizine 10mg', category: 'Allergy', stock: 90, price: 12, unit: 'strip', description: 'Antihistamine - Allergy Relief' },
    { id: 6, name: 'Aspirin 500mg', category: 'Pain Relief', stock: 200, price: 10, unit: 'strip', description: 'Heart & Pain Relief' },
    { id: 7, name: 'Ibuprofen 400mg', category: 'Pain Relief', stock: 160, price: 18, unit: 'strip', description: 'Anti-inflammatory Pain Relief' },
    { id: 8, name: 'Vitamin D3 1000IU', category: 'Vitamins', stock: 85, price: 22, unit: 'bottle', description: 'Calcium Absorption & Bone Health' },
    { id: 9, name: 'Cough Syrup', category: 'Cough & Cold', stock: 45, price: 80, unit: 'bottle', description: 'Wet & Dry Cough Relief' },
    { id: 10, name: 'Savlon Antiseptic Cream', category: 'First Aid', stock: 75, price: 65, unit: 'tube', description: 'Wound Disinfectant & Antiseptic' },
    { id: 11, name: 'Elastic Bandage', category: 'First Aid', stock: 120, price: 40, unit: 'piece', description: 'Support & Compression Bandage' },
    { id: 12, name: 'Cotton Gauze Pads', category: 'First Aid', stock: 500, price: 5, unit: 'pack', description: 'Sterile Wound Dressing' },
    { id: 13, name: 'Thermometer Digital', category: 'Medical Device', stock: 25, price: 299, unit: 'piece', description: 'Digital Temperature Measurement' },
    { id: 14, name: 'Blood Pressure Monitor', category: 'Medical Device', stock: 15, price: 1299, unit: 'piece', description: 'Digital BP Measurement' },
    { id: 15, name: 'Multivitamin Tablet', category: 'Vitamins', stock: 110, price: 120, unit: 'bottle', description: 'Daily Nutritional Supplement' },
    { id: 16, name: 'Antacid Tablets', category: 'Antacid', stock: 140, price: 15, unit: 'strip', description: 'Instant Acidity Relief' },
    { id: 17, name: 'Antibiotic Ointment', category: 'First Aid', stock: 60, price: 45, unit: 'tube', description: 'Topical Antibiotic Treatment' },
    { id: 18, name: 'Pain Relief Gel', category: 'Pain Relief', stock: 95, price: 55, unit: 'tube', description: 'External Muscle & Joint Pain Relief' },
    { id: 19, name: 'Loperamide 2mg', category: 'Digestive', stock: 100, price: 28, unit: 'strip', description: 'Diarrhea & Loose Motion Relief' },
    { id: 20, name: 'Nasal Spray', category: 'Cold & Flu', stock: 70, price: 75, unit: 'bottle', description: 'Nasal Congestion Relief' },
  ]);

  const [upcomingOrders, setUpcomingOrders] = useState<Array<{
    id: string;
    medicineName: string;
    quantity: number;
    unit: string;
    supplierName: string;
    expectedDate: string;
    status: 'ordered' | 'in-transit' | 'arriving-today';
    orderDate: string;
  }>>([
    {
      id: 'ORD-001',
      medicineName: 'Vitamin C 500mg',
      quantity: 100,
      unit: 'strips',
      supplierName: 'MediCare Supplies Ltd',
      expectedDate: new Date(new Date().getTime() + 2 * 24 * 60 * 60 * 1000).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' }),
      status: 'in-transit',
      orderDate: new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' }),
    }
  ]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navItems = [
    { icon: <HomeIcon className="w-5 h-5" />, label: 'Home', isActive: activeTab === 'home', onClick: () => setActiveTab('home') },
    { icon: <PackageIcon className="w-5 h-5" />, label: 'Inventory', badge: 5, isActive: activeTab === 'inventory', onClick: () => setActiveTab('inventory') },
    { icon: <ClipboardListIcon className="w-5 h-5" />, label: 'Orders', isActive: activeTab === 'orders', onClick: () => setActiveTab('orders') },
    { icon: <BarChartIcon className="w-5 h-5" />, label: 'Analytics', isActive: activeTab === 'analytics', onClick: () => setActiveTab('analytics') },
    { icon: <SettingsIcon className="w-5 h-5" />, label: 'Profile', isActive: activeTab === 'profile', onClick: () => setActiveTab('profile') },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return <PharmacyHomeTab showUpcomingOrdersModal={showUpcomingOrdersModal} setShowUpcomingOrdersModal={setShowUpcomingOrdersModal} upcomingOrders={upcomingOrders} setUpcomingOrders={setUpcomingOrders} inventoryItems={inventoryItems} setInventoryItems={setInventoryItems} />;
      case 'inventory':
        return <InventoryTab inventoryItems={inventoryItems} setInventoryItems={setInventoryItems} />;
      case 'orders':
        return <OrdersTab upcomingOrders={upcomingOrders} />;
      case 'analytics':
        return <AnalyticsTab />;
      case 'profile':
        return <PharmacyProfileTab onLogout={handleLogout} inventoryItems={inventoryItems} setInventoryItems={setInventoryItems} />;
      default:
        return <PharmacyHomeTab showUpcomingOrdersModal={showUpcomingOrdersModal} setShowUpcomingOrdersModal={setShowUpcomingOrdersModal} upcomingOrders={upcomingOrders} setUpcomingOrders={setUpcomingOrders} inventoryItems={inventoryItems} setInventoryItems={setInventoryItems} />;
    }
  };

  return (
    <MobileLayout
      header={
        <DashboardHeader
          title={user?.name || 'MediCare Pharmacy'}
          subtitle="Verified Pharmacy"
          avatar={
            <div className="w-11 h-11 bg-gradient-accent rounded-full flex items-center justify-center shadow-md">
              <PillIcon className="w-6 h-6 text-accent-foreground" />
            </div>
          }
          actions={
            <Button variant="ghost" size="icon-sm" className="relative">
              <BellIcon className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-destructive text-destructive-foreground text-[10px] font-bold rounded-full flex items-center justify-center">
                5
              </span>
            </Button>
          }
        />
      }
      footer={<BottomNav items={navItems} />}
    >
      <div className="px-5 py-4">
        {renderContent()}
      </div>
    </MobileLayout>
  );
};

const PharmacyHomeTab: React.FC<{
  showUpcomingOrdersModal: boolean;
  setShowUpcomingOrdersModal: (show: boolean) => void;
  upcomingOrders: Array<{
    id: string;
    medicineName: string;
    quantity: number;
    unit: string;
    supplierName: string;
    expectedDate: string;
    status: 'ordered' | 'in-transit' | 'arriving-today';
    orderDate: string;
  }>;
  setUpcomingOrders: (orders: Array<{
    id: string;
    medicineName: string;
    quantity: number;
    unit: string;
    supplierName: string;
    expectedDate: string;
    status: 'ordered' | 'in-transit' | 'arriving-today';
    orderDate: string;
  }>) => void;
  inventoryItems: Array<{
    id: number;
    name: string;
    category: string;
    stock: number;
    price: number;
    unit: string;
    description: string;
  }>;
  setInventoryItems: (items: Array<{
    id: number;
    name: string;
    category: string;
    stock: number;
    price: number;
    unit: string;
    description: string;
  }>) => void;
}> = ({ showUpcomingOrdersModal, setShowUpcomingOrdersModal, upcomingOrders, setUpcomingOrders, inventoryItems, setInventoryItems }) => {
  const [showExpiryModal, setShowExpiryModal] = useState(false);

  const [showSalesModal, setShowSalesModal] = useState(false);
  const [showBillingPage, setShowBillingPage] = useState(false);
  const [showLowStockModal, setShowLowStockModal] = useState(false);
  const [showReorderModal, setShowReorderModal] = useState(false);
  const [selectedMedicineForReorder, setSelectedMedicineForReorder] = useState<any>(null);
  const [reorderQuantity, setReorderQuantity] = useState('');
  const [reorderSupplier, setReorderSupplier] = useState('');
  const [todaysSalesData, setTodaysSalesData] = useState<Array<{
    medicineName: string;
    quantity: number;
    price: number;
    total: number;
  }>>([
    { medicineName: 'Paracetamol 500mg', quantity: 59, price: 50, total: 2950 },
    { medicineName: 'Amoxicillin 250mg', quantity: 30, price: 120, total: 3600 },
    { medicineName: 'Metformin 500mg', quantity: 29, price: 60, total: 1740 },
    { medicineName: 'Cough Syrup', quantity: 52, price: 80, total: 4160 },
  ]);
  const { toast } = useToast();

  // Suppliers list
  const suppliers = [
    { id: 1, name: 'MediCare Supplies Ltd', phone: '+91-80-12345678', email: 'order@medicareupplies.com' },
    { id: 2, name: 'PharmaCorp Distributors', phone: '+91-80-87654321', email: 'orders@pharmacorp.com' },
    { id: 3, name: 'Health Plus Wholesale', phone: '+91-80-55566677', email: 'supply@healthplus.com' },
    { id: 4, name: 'Global Pharma Ltd', phone: '+91-80-99988877', email: 'procurement@globalpharma.com' },
  ];

  // Low stock medicines data - using state for dynamic updates
  const [lowStockMedicines, setLowStockMedicines] = useState([
    { id: 1, name: 'Paracetamol 500mg', currentStock: 15, minStock: 50, unit: 'strips' },
    { id: 2, name: 'Amoxicillin 250mg', currentStock: 8, minStock: 30, unit: 'blister' },
    { id: 3, name: 'Metformin 500mg', currentStock: 20, minStock: 40, unit: 'strips' },
    { id: 4, name: 'Vitamin D3 1000IU', currentStock: 5, minStock: 25, unit: 'bottle' },
    { id: 5, name: 'Cough Syrup', currentStock: 3, minStock: 20, unit: 'bottle' },
  ]);

  // Medicine Expiry Alert data
  const [expiryAlerts, setExpiryAlerts] = useState<Array<{
    id: number;
    name: string;
    batch: string;
    expiryDate: string;
    daysLeft: number;
    stock: number;
    unit: string;
    profitLoss: number;
  }>>([
    { id: 1, name: 'Vitamin C 500mg', batch: 'BAT-2024-001', expiryDate: 'Feb 28, 2026', daysLeft: 31, stock: 120, unit: 'strips', profitLoss: 2400 },
    { id: 2, name: 'Aspirin 500mg', batch: 'BAT-2023-045', expiryDate: 'Feb 10, 2026', daysLeft: 13, stock: 85, unit: 'strips', profitLoss: 850 },
    { id: 3, name: 'Antacid Tablets', batch: 'BAT-2024-012', expiryDate: 'Mar 15, 2026', daysLeft: 46, stock: 150, unit: 'strips', profitLoss: 2250 },
    { id: 4, name: 'Cough Syrup', batch: 'BAT-2023-078', expiryDate: 'Feb 05, 2026', daysLeft: 8, stock: 25, unit: 'bottle', profitLoss: 2000 },
    { id: 5, name: 'Ibuprofen 400mg', batch: 'BAT-2024-033', expiryDate: 'Feb 20, 2026', daysLeft: 23, stock: 95, unit: 'strips', profitLoss: 1710 },
  ]);

  // Handle reorder
  const handleReorder = () => {
    if (!reorderSupplier.trim() || !reorderQuantity.trim()) {
      toast({
        title: 'Invalid Input',
        description: 'Please select a supplier and enter quantity',
        variant: 'destructive',
      });
      return;
    }

    const supplierInfo = suppliers.find(s => s.id === parseInt(reorderSupplier));
    
    // Calculate expected delivery date (3-7 days from now)
    const today = new Date();
    const deliveryDays = Math.floor(Math.random() * 5) + 3; // 3-7 days
    const expectedDate = new Date(today.getTime() + deliveryDays * 24 * 60 * 60 * 1000);
    
    // Create new upcoming order
    const newOrder = {
      id: `ORD-${Date.now()}`,
      medicineName: selectedMedicineForReorder.name,
      quantity: parseInt(reorderQuantity),
      unit: selectedMedicineForReorder.unit,
      supplierName: supplierInfo?.name || 'Unknown Supplier',
      expectedDate: expectedDate.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' }),
      status: 'ordered' as const,
      orderDate: new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' }),
    };

    // Add to upcoming orders
    setUpcomingOrders([...upcomingOrders, newOrder]);
    
    toast({
      title: 'Reorder Created',
      description: `${selectedMedicineForReorder.name} (${reorderQuantity} ${selectedMedicineForReorder.unit}) ordered from ${supplierInfo?.name}. Expected delivery: ${newOrder.expectedDate}`,
    });

    // Remove medicine from low stock list after reorder
    setLowStockMedicines(lowStockMedicines.filter(med => med.id !== selectedMedicineForReorder.id));
    

    // Close modal and reset
    setShowReorderModal(false);
    setReorderQuantity('');
    setReorderSupplier('');
    setSelectedMedicineForReorder(null);
  };

  // Function to add bill to today's sales
  const addBillToTodaysSales = (billItems: Array<{ id: string; medicineName: string; category: string; price: number; quantity: number }>, billTotal: number) => {
    const updatedSalesData = [...todaysSalesData];
    const updatedInventory = [...inventoryItems];

    billItems.forEach(billItem => {
      const existingMedicine = updatedSalesData.find(sale => sale.medicineName === billItem.medicineName);
      
      if (existingMedicine) {
        existingMedicine.quantity += billItem.quantity;
        existingMedicine.total += billItem.price * billItem.quantity;
      } else {
        updatedSalesData.push({
          medicineName: billItem.medicineName,
          quantity: billItem.quantity,
          price: billItem.price,
          total: billItem.price * billItem.quantity,
        });
      }

      // Also reduce from inventory
      const inventoryItem = updatedInventory.find(item => item.name === billItem.medicineName);
      if (inventoryItem) {
        inventoryItem.stock = Math.max(0, inventoryItem.stock - billItem.quantity);
      }
    });

    setTodaysSalesData(updatedSalesData);
    setInventoryItems(updatedInventory);
  };

  const handlePrescriptionIdChange = (value: string) => {
    setPrescriptionId(value);
    if (value.length > 0) {
      const result = searchQuerySchema.safeParse(value);
      if (!result.success) {
        setPrescriptionError(result.error.errors[0].message);
      } else {
        setPrescriptionError('');
      }
    } else {
      setPrescriptionError('');
    }
  };

  const handleVerify = () => {
    const validation = searchQuerySchema.safeParse(prescriptionId);
    if (!validation.success || prescriptionId.trim().length === 0) {
      toast({
        title: 'Invalid Prescription ID',
        description: 'Please enter a valid prescription ID',
        variant: 'destructive',
      });
      return;
    }
    // Proceed with verification
    toast({
      title: 'Prescription Verified',
      description: `Prescription ${prescriptionId} verified successfully`,
    });
  };

  const totalMedicinesSold = todaysSalesData.reduce((sum, item) => sum + item.quantity, 0);
  const totalSalesAmount = todaysSalesData.reduce((sum, item) => sum + item.total, 0);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Stats Grid - 3 Equal Columns */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 auto-rows-fr">
        <div 
          className="cursor-pointer active:scale-95 transition-transform h-full"
          onClick={() => setShowSalesModal(true)}
        >
          <StatCard
            title="Today's Sales"
            value={`₹${totalSalesAmount.toLocaleString()}`}
            icon={<BarChartIcon className="w-5 h-5" />}
            color="primary"
          />
        </div>
        <div 
          className="cursor-pointer active:scale-95 transition-transform h-full"
          onClick={() => setShowUpcomingOrdersModal(true)}
        >
          <StatCard
            title="Upcoming Orders"
            value={upcomingOrders.length}
            subtitle={upcomingOrders.length === 1 ? 'Order' : 'Orders'}
            icon={<ClipboardListIcon className="w-5 h-5" />}
            color="success"
          />
        </div>
        <div 
          className="cursor-pointer active:scale-95 transition-transform h-full"
          onClick={() => setShowLowStockModal(true)}
        >
          <StatCard
            title="Low Stock"
            value={lowStockMedicines.length}
            subtitle="Items"
            icon={<AlertTriangleIcon className="w-5 h-5" />}
            color="warning"
          />
        </div>
      </div>

      {/* Create Bill Premium Section */}
      <div className="mt-6">
        <div className="bg-gradient-to-br from-primary/20 via-success/10 to-primary/5 rounded-3xl p-8 border border-primary/30 shadow-lg relative overflow-hidden">
          {/* Background decorative elements */}
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-success/20 rounded-full blur-3xl" />
          <div className="absolute -bottom-5 -left-10 w-32 h-32 bg-primary/20 rounded-full blur-3xl" />
          
          <div className="relative z-10">
            <div className="flex items-center justify-between">
              <h3 className="text-2xl sm:text-3xl font-bold text-foreground">CREATE BILL</h3>
              <Button
                className="h-12 sm:h-14 px-8 rounded-xl bg-gradient-to-r from-primary to-success text-white font-semibold hover:shadow-lg transition-all hover:scale-[1.02]"
                onClick={() => setShowBillingPage(true)}
              >
                <PlusIcon className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Medicine Expiry Alert Section */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <SectionHeader title="Medicine Expiry Alerts" />
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => setShowExpiryModal(true)}
            className="text-xs sm:text-sm text-primary hover:bg-primary/10"
          >
            View All →
          </Button>
        </div>
        
        <div className="space-y-3">
          {expiryAlerts.slice(0, 4).map((alert) => {
            const urgency = alert.daysLeft <= 7 ? 'critical' : alert.daysLeft <= 15 ? 'high' : 'medium';
            const bgColor = urgency === 'critical' ? 'bg-destructive/10 border-destructive/30' : urgency === 'high' ? 'bg-warning/10 border-warning/30' : 'bg-accent/10 border-accent/30';
            const textColor = urgency === 'critical' ? 'text-destructive' : urgency === 'high' ? 'text-warning' : 'text-accent';
            const badgeColor = urgency === 'critical' ? 'bg-destructive/20 text-destructive' : urgency === 'high' ? 'bg-warning/20 text-warning' : 'bg-accent/20 text-accent';
            
            return (
              <Card key={alert.id} variant="elevated" className={`border ${bgColor} hover:shadow-md transition-all cursor-pointer`}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-semibold text-foreground text-sm truncate">{alert.name}</h4>
                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${badgeColor}`}>
                          {alert.daysLeft} days
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs mb-2">
                        <div>
                          <p className="text-muted-foreground">Batch</p>
                          <p className="font-medium text-foreground">{alert.batch}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Expires</p>
                          <p className="font-medium text-foreground">{alert.expiryDate}</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <p className="text-muted-foreground">Stock</p>
                          <p className="font-medium text-foreground">{alert.stock} {alert.unit}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Potential Loss</p>
                          <p className={`font-bold ${textColor}`}>₹{alert.profitLoss}</p>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2 flex-shrink-0">
                      <Button 
                        size="sm" 
                        variant="outline"
                        className="text-xs h-8"
                        onClick={(e) => {
                          e.stopPropagation();
                          toast({
                            title: 'Sale Created',
                            description: `Marked ${alert.name} for sale promotion`,
                          });
                        }}
                      >
                        Sale
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        className="text-xs h-8 text-destructive border-destructive/30 hover:bg-destructive/10"
                        onClick={(e) => {
                          e.stopPropagation();
                          setExpiryAlerts(expiryAlerts.filter(a => a.id !== alert.id));
                          toast({
                            title: 'Disposal Requested',
                            description: `${alert.name} marked for disposal`,
                          });
                        }}
                      >
                        Dispose
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Today's Sales Modal */}
      {showSalesModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-4 animate-fade-in">
          <Card className="w-full sm:max-w-md rounded-3xl sm:rounded-2xl shadow-2xl border-0 overflow-hidden">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-primary/20 to-primary/10 p-6 flex items-center justify-between border-b border-primary/10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center">
                  <BarChartIcon className="w-5 h-5 text-primary" />
                </div>
                <h2 className="text-lg font-bold text-foreground">Today's Sales</h2>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowSalesModal(false)}
                className="h-8 w-8 p-0"
              >
                ✕
              </Button>
            </div>

            {/* Modal Content */}
            <CardContent className="p-6 space-y-6">
              {/* Summary Cards */}
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-primary/10 rounded-xl p-4 text-center">
                  <p className="text-2xl font-bold text-primary">{totalMedicinesSold}</p>
                  <p className="text-xs text-muted-foreground mt-1">Medicines Sold</p>
                </div>
                <div className="bg-success/10 rounded-xl p-4 text-center">
                  <p className="text-2xl font-bold text-success">{todaysSalesData.length}</p>
                  <p className="text-xs text-muted-foreground mt-1">Types</p>
                </div>
                <div className="bg-accent/10 rounded-xl p-4 text-center">
                  <p className="text-2xl font-bold text-accent">₹{totalSalesAmount}</p>
                  <p className="text-xs text-muted-foreground mt-1">Total</p>
                </div>
              </div>

              {/* Sales Details Table */}
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-foreground">Sales Breakdown</h3>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {todaysSalesData.map((item, index) => (
                    <div key={index} className="bg-muted/50 rounded-lg p-3">
                      <div className="flex justify-between items-start mb-2">
                        <p className="font-medium text-foreground text-sm">{item.medicineName}</p>
                        <p className="font-bold text-primary">₹{item.total}</p>
                      </div>
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>Quantity: {item.quantity} units</span>
                        <span>Price: ₹{item.price}/unit</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Total Sales Amount */}
              <div className="bg-gradient-to-r from-primary/10 to-success/10 rounded-xl p-4 border border-primary/20">
                <div className="flex justify-between items-center">
                  <p className="font-semibold text-foreground">Total Sales Today</p>
                  <p className="text-2xl font-bold text-primary">₹{totalSalesAmount}</p>
                </div>
              </div>

              <Button 
                className="w-full" 
                onClick={() => setShowSalesModal(false)}
              >
                Close
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Low Stock Modal */}
      {showLowStockModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="w-full sm:max-w-2xl max-h-screen sm:max-h-[85vh] flex flex-col bg-white rounded-3xl sm:rounded-2xl shadow-2xl border-0 overflow-hidden">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-warning/20 to-warning/10 p-6 flex items-center justify-between border-b border-warning/10 flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-warning/20 rounded-lg flex items-center justify-center">
                  <AlertTriangleIcon className="w-5 h-5 text-warning" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-foreground">Low Stock Items</h2>
                  <p className="text-xs text-muted-foreground mt-1">{lowStockMedicines.length} medicines require restocking</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowLowStockModal(false)}
                className="h-8 w-8 p-0"
              >
                ✕
              </Button>
            </div>

            {/* Modal Content - Scrollable */}
            <div className="flex-1 overflow-y-auto">
              <div className="p-6">
                <div className="space-y-3">
                  {lowStockMedicines.map((medicine) => {
                    const stockPercentage = (medicine.currentStock / medicine.minStock) * 100;
                    const isUrgent = stockPercentage < 30;
                    
                    return (
                      <div key={medicine.id} className={`border rounded-2xl p-4 transition-all ${isUrgent ? 'bg-destructive/5 border-destructive/30' : 'bg-warning/5 border-warning/30'}`}>
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-semibold text-foreground">{medicine.name}</h3>
                              {isUrgent && (
                                <span className="text-[10px] px-2 py-1 bg-destructive text-white rounded-full font-bold">URGENT</span>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground">Unit: {medicine.unit}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-bold text-foreground">{medicine.currentStock}/{medicine.minStock}</p>
                            <p className="text-xs text-muted-foreground">Current/Min</p>
                          </div>
                        </div>

                        {/* Stock Progress Bar */}
                        <div className="mb-3">
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-xs text-muted-foreground">Stock Level</span>
                            <span className={`text-xs font-semibold ${isUrgent ? 'text-destructive' : 'text-warning'}`}>{Math.round(stockPercentage)}%</span>
                          </div>
                          <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div 
                              className={`h-full transition-all ${isUrgent ? 'bg-destructive' : 'bg-warning'}`}
                              style={{ width: `${Math.min(stockPercentage, 100)}%` }}
                            />
                          </div>
                        </div>

                        {/* Stock Info & Action */}
                        <div className="flex items-center justify-between">
                          <div className="flex gap-4 text-xs">
                            <div>
                              <p className="text-muted-foreground">Shortage</p>
                              <p className="font-semibold text-foreground">{medicine.minStock - medicine.currentStock} units</p>
                            </div>
                          </div>
                          <Button 
                            size="sm"
                            className="bg-warning hover:bg-warning/90 text-white"
                            onClick={() => {
                              setSelectedMedicineForReorder(medicine);
                              setShowReorderModal(true);
                            }}
                          >
                            Reorder
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Summary Section */}
                <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 mt-6">
                  <p className="text-sm font-semibold text-foreground mb-2">Summary</p>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground text-xs">Total Items Low</p>
                      <p className="text-xl font-bold text-warning">{lowStockMedicines.length}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground text-xs">Urgent Items</p>
                      <p className="text-xl font-bold text-destructive">{lowStockMedicines.filter(m => (m.currentStock / m.minStock) * 100 < 30).length}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Button - Fixed at Bottom */}
            <div className="border-t border-warning/10 bg-white p-6 flex-shrink-0">
              <Button 
                className="w-full h-11 bg-primary hover:bg-primary/90 text-white font-semibold"
                onClick={() => setShowLowStockModal(false)}
              >
                Done
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Reorder Modal */}
      {showReorderModal && selectedMedicineForReorder && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="w-full sm:max-w-md max-h-screen sm:max-h-[85vh] flex flex-col bg-white rounded-3xl sm:rounded-2xl shadow-2xl border-0 overflow-hidden">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-primary/20 to-primary/10 p-6 flex items-center justify-between border-b border-primary/10 flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center">
                  <PlusIcon className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-foreground">Create Reorder</h2>
                  <p className="text-xs text-muted-foreground mt-1">{selectedMedicineForReorder.name}</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setShowReorderModal(false);
                  setSelectedMedicineForReorder(null);
                  setReorderQuantity('');
                  setReorderSupplier('');
                }}
                className="h-8 w-8 p-0"
              >
                ✕
              </Button>
            </div>

            {/* Modal Content - Scrollable */}
            <div className="flex-1 overflow-y-auto">
              <div className="p-6 space-y-5">
                {/* Medicine Info */}
                <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
                  <p className="text-sm font-semibold text-foreground mb-3">Medicine Details</p>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Current Stock:</span>
                      <span className="font-semibold text-foreground">{selectedMedicineForReorder.currentStock} {selectedMedicineForReorder.unit}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Minimum Stock:</span>
                      <span className="font-semibold text-foreground">{selectedMedicineForReorder.minStock} {selectedMedicineForReorder.unit}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Shortage:</span>
                      <span className="font-semibold text-warning">{selectedMedicineForReorder.minStock - selectedMedicineForReorder.currentStock} {selectedMedicineForReorder.unit}</span>
                    </div>
                  </div>
                </div>

                {/* Supplier Selection */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-foreground">Select Supplier *</label>
                  <select
                    value={reorderSupplier}
                    onChange={(e) => setReorderSupplier(e.target.value)}
                    className="w-full h-10 px-3 border border-primary/20 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="">-- Choose a supplier --</option>
                    {suppliers.map(supplier => (
                      <option key={supplier.id} value={supplier.id}>
                        {supplier.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Supplier Details */}
                {reorderSupplier && (
                  <div className="bg-success/5 border border-success/20 rounded-xl p-4">
                    <p className="text-xs font-semibold text-muted-foreground mb-2">Supplier Contact</p>
                    <div className="space-y-1 text-xs">
                      <p className="text-foreground"><span className="font-semibold">Phone:</span> {suppliers.find(s => s.id === parseInt(reorderSupplier))?.phone}</p>
                      <p className="text-foreground"><span className="font-semibold">Email:</span> {suppliers.find(s => s.id === parseInt(reorderSupplier))?.email}</p>
                    </div>
                  </div>
                )}

                {/* Quantity Input */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-foreground">Quantity to Reorder *</label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      min="1"
                      placeholder="Enter quantity"
                      value={reorderQuantity}
                      onChange={(e) => setReorderQuantity(e.target.value)}
                      className="flex-1 h-10 px-3 border border-primary/20 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                    <div className="h-10 px-4 bg-primary/10 rounded-lg flex items-center justify-center text-sm font-semibold text-primary">
                      {selectedMedicineForReorder.unit}
                    </div>
                  </div>
                </div>

                {/* Recommendation */}
                <div className="bg-info/5 border border-info/20 rounded-lg p-3 text-xs">
                  <p className="text-muted-foreground">
                    <span className="font-semibold">Recommendation:</span> Order at least <span className="font-bold text-foreground">{selectedMedicineForReorder.minStock - selectedMedicineForReorder.currentStock}</span> units to reach minimum stock
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons - Fixed at Bottom */}
            <div className="border-t border-primary/10 bg-white p-6 flex-shrink-0 flex gap-3">
              <Button
                variant="outline"
                className="flex-1 h-11"
                onClick={() => {
                  setShowReorderModal(false);
                  setSelectedMedicineForReorder(null);
                  setReorderQuantity('');
                  setReorderSupplier('');
                }}
              >
                Cancel
              </Button>
              <Button
                className="flex-1 h-11 bg-primary hover:bg-primary/90 text-white font-semibold"
                onClick={handleReorder}
              >
                Confirm Reorder
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Upcoming Orders Modal */}
      {showUpcomingOrdersModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="w-full sm:max-w-2xl max-h-screen sm:max-h-[85vh] flex flex-col bg-white rounded-3xl sm:rounded-2xl shadow-2xl border-0 overflow-hidden">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-success/20 to-success/10 p-6 flex items-center justify-between border-b border-success/10 flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-success/20 to-success/10 rounded-lg flex items-center justify-center">
                  <ClipboardListIcon className="w-6 h-6 text-success" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-foreground">Upcoming Orders</h2>
                  <p className="text-xs text-muted-foreground mt-1">Stock arriving soon</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowUpcomingOrdersModal(false)}
                className="h-8 w-8 p-0"
              >
                ✕
              </Button>
            </div>

            {/* Modal Content - Scrollable */}
            <div className="flex-1 overflow-y-auto">
              <div className="p-6 space-y-4">
                {upcomingOrders.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-4">
                      <CheckCircleIcon className="w-8 h-8 text-success" />
                    </div>
                    <p className="text-foreground font-semibold mb-2">No Upcoming Orders</p>
                    <p className="text-sm text-muted-foreground">All your medicines are well stocked. Reorder items to see them here.</p>
                  </div>
                ) : (
                  <>
                    {/* Summary Stats */}
                    <div className="grid grid-cols-3 gap-3 mb-4">
                      <div className="bg-success/10 rounded-xl p-4 text-center">
                        <p className="text-2xl font-bold text-success">{upcomingOrders.length}</p>
                        <p className="text-xs text-muted-foreground mt-1">Orders</p>
                      </div>
                      <div className="bg-primary/10 rounded-xl p-4 text-center">
                        <p className="text-2xl font-bold text-primary">{upcomingOrders.reduce((sum, order) => sum + order.quantity, 0)}</p>
                        <p className="text-xs text-muted-foreground mt-1">Total Items</p>
                      </div>
                      <div className="bg-accent/10 rounded-xl p-4 text-center">
                        <p className="text-lg font-bold text-accent">
                          {upcomingOrders.length > 0 ? Math.min(...upcomingOrders.map(o => {
                            const today = new Date();
                            const deliveryDate = new Date(o.expectedDate);
                            return Math.ceil((deliveryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
                          })) : 0}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">Days Left</p>
                      </div>
                    </div>

                    {/* Orders List */}
                    <div className="space-y-3">
                      {upcomingOrders.map((order, index) => {
                        const today = new Date();
                        const deliveryDate = new Date(order.expectedDate);
                        const daysLeft = Math.ceil((deliveryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
                        const isArrivingToday = daysLeft === 0;
                        const isInTransit = daysLeft > 0 && daysLeft <= 2;
                        
                        return (
                          <div key={order.id} className="bg-gradient-to-br from-success/5 to-primary/5 rounded-2xl p-5 border border-success/20 hover:border-success/40 transition-all">
                            {/* Order Header */}
                            <div className="flex items-start justify-between mb-4">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  <h3 className="font-bold text-foreground text-base">{order.medicineName}</h3>
                                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                                    isArrivingToday ? 'bg-destructive/20 text-destructive' :
                                    isInTransit ? 'bg-accent/20 text-accent' :
                                    'bg-success/20 text-success'
                                  }`}>
                                    {isArrivingToday ? '🔥 Arriving Today' : isInTransit ? '📦 In Transit' : '✓ Ordered'}
                                  </span>
                                </div>
                                <p className="text-sm text-muted-foreground">{order.quantity} {order.unit}</p>
                              </div>
                            </div>

                            {/* Order Details Grid */}
                            <div className="grid grid-cols-2 gap-3 mb-4">
                              <div className="bg-white/60 backdrop-blur rounded-lg p-3">
                                <p className="text-xs text-muted-foreground font-medium">Ordered From</p>
                                <p className="text-sm font-semibold text-foreground mt-1">{order.supplierName}</p>
                              </div>
                              <div className="bg-white/60 backdrop-blur rounded-lg p-3">
                                <p className="text-xs text-muted-foreground font-medium">Expected Date</p>
                                <p className="text-sm font-semibold text-foreground mt-1">{order.expectedDate}</p>
                              </div>
                              <div className="bg-white/60 backdrop-blur rounded-lg p-3">
                                <p className="text-xs text-muted-foreground font-medium">Order Date</p>
                                <p className="text-sm font-semibold text-foreground mt-1">{order.orderDate}</p>
                              </div>
                              <div className="bg-white/60 backdrop-blur rounded-lg p-3">
                                <p className="text-xs text-muted-foreground font-medium">Days Remaining</p>
                                <p className={`text-sm font-bold mt-1 ${
                                  isArrivingToday ? 'text-destructive' :
                                  isInTransit ? 'text-accent' :
                                  'text-success'
                                }`}>{Math.max(0, daysLeft)} days</p>
                              </div>
                            </div>

                            {/* Progress Bar */}
                            <div className="mb-3">
                              <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                                <div 
                                  className={`h-full rounded-full transition-all ${
                                    isArrivingToday ? 'bg-destructive' :
                                    isInTransit ? 'bg-accent' :
                                    'bg-success'
                                  }`}
                                  style={{ 
                                    width: `${Math.max(0, Math.min(100, 100 - (daysLeft / 7) * 100))}%` 
                                  }}
                                />
                              </div>
                            </div>

                            {/* Order ID */}
                            <p className="text-xs text-muted-foreground">Order ID: {order.id}</p>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Modal Footer - Fixed */}
            <div className="border-t border-muted bg-muted/30 p-4 flex-shrink-0">
              <Button 
                className="w-full h-11 bg-success hover:bg-success/90 text-white font-semibold"
                onClick={() => setShowUpcomingOrdersModal(false)}
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Billing Page */}
      {/* Medicine Expiry Alerts Modal */}
      {showExpiryModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="w-full sm:max-w-2xl max-h-screen sm:max-h-[85vh] flex flex-col bg-white rounded-3xl sm:rounded-2xl shadow-2xl border-0 overflow-hidden">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-warning/20 to-warning/10 p-6 flex items-center justify-between border-b border-warning/10 flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-warning/20 to-warning/10 rounded-lg flex items-center justify-center">
                  <AlertTriangleIcon className="w-6 h-6 text-warning" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-foreground">Medicine Expiry Alerts</h2>
                  <p className="text-xs text-muted-foreground mt-1">Medicines expiring soon</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowExpiryModal(false)}
                className="h-8 w-8 p-0"
              >
                ✕
              </Button>
            </div>

            {/* Modal Content - Scrollable */}
            <div className="flex-1 overflow-y-auto">
              <div className="p-6 space-y-3">
                {expiryAlerts.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-4">
                      <CheckCircleIcon className="w-8 h-8 text-success" />
                    </div>
                    <p className="text-foreground font-semibold mb-2">All Clear!</p>
                    <p className="text-sm text-muted-foreground">No medicines expiring soon. Great inventory management!</p>
                  </div>
                ) : (
                  <>
                    {/* Summary Stats */}
                    <div className="grid grid-cols-2 gap-3 mb-4">
                      <div className="bg-destructive/10 rounded-xl p-4 text-center">
                        <p className="text-2xl font-bold text-destructive">{expiryAlerts.filter(a => a.daysLeft <= 7).length}</p>
                        <p className="text-xs text-muted-foreground mt-1">Urgent (≤7 days)</p>
                      </div>
                      <div className="bg-warning/10 rounded-xl p-4 text-center">
                        <p className="text-2xl font-bold text-warning">{expiryAlerts.length - expiryAlerts.filter(a => a.daysLeft <= 7).length}</p>
                        <p className="text-xs text-muted-foreground mt-1">Total Expiry</p>
                      </div>
                    </div>

                    {/* Expiry Items */}
                    {expiryAlerts.map((alert) => {
                      const urgency = alert.daysLeft <= 7 ? 'critical' : alert.daysLeft <= 15 ? 'high' : 'medium';
                      const bgColor = urgency === 'critical' ? 'bg-destructive/10 border-destructive/30' : urgency === 'high' ? 'bg-warning/10 border-warning/30' : 'bg-accent/10 border-accent/30';
                      const textColor = urgency === 'critical' ? 'text-destructive' : urgency === 'high' ? 'text-warning' : 'text-accent';
                      const badgeColor = urgency === 'critical' ? 'bg-destructive text-white' : urgency === 'high' ? 'bg-warning text-white' : 'bg-accent text-white';
                      
                      return (
                        <Card key={alert.id} variant="elevated" className={`border ${bgColor}`}>
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between gap-3 mb-3">
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-2">
                                  <h4 className="font-bold text-foreground truncate">{alert.name}</h4>
                                  <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${badgeColor} flex-shrink-0`}>
                                    {alert.daysLeft}d
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-3 text-sm">
                              <div className="bg-white/60 backdrop-blur rounded-lg p-3">
                                <p className="text-xs text-muted-foreground font-medium">Batch</p>
                                <p className="font-semibold text-foreground mt-1">{alert.batch}</p>
                              </div>
                              <div className="bg-white/60 backdrop-blur rounded-lg p-3">
                                <p className="text-xs text-muted-foreground font-medium">Expires</p>
                                <p className="font-semibold text-foreground mt-1">{alert.expiryDate}</p>
                              </div>
                              <div className="bg-white/60 backdrop-blur rounded-lg p-3">
                                <p className="text-xs text-muted-foreground font-medium">Stock</p>
                                <p className="font-semibold text-foreground mt-1">{alert.stock} {alert.unit}</p>
                              </div>
                            </div>

                            <div className="mb-3 p-3 bg-foreground/5 rounded-lg">
                              <p className="text-xs text-muted-foreground font-medium mb-1">Potential Loss</p>
                              <p className={`text-lg font-bold ${textColor}`}>₹{alert.profitLoss}</p>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-2">
                              <Button 
                                size="sm" 
                                className="flex-1 text-xs h-9 bg-amber-500 hover:bg-amber-600 text-white font-semibold"
                                onClick={() => {
                                  toast({
                                    title: 'Sale Created',
                                    description: `${alert.name} - Sale promotion created to clear stock`,
                                  });
                                }}
                              >
                                🏷️ Mark for Sale
                              </Button>
                              <Button 
                                size="sm" 
                                variant="outline"
                                className="flex-1 text-xs h-9 text-destructive border-destructive/30 hover:bg-destructive/10"
                                onClick={() => {
                                  setExpiryAlerts(expiryAlerts.filter(a => a.id !== alert.id));
                                  toast({
                                    title: 'Disposal Request Created',
                                    description: `${alert.name} marked for disposal`,
                                  });
                                }}
                              >
                                🗑️ Dispose
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="border-t border-muted bg-muted/30 p-4 flex-shrink-0">
              <Button 
                className="w-full h-11 bg-warning hover:bg-warning/90 text-white font-semibold"
                onClick={() => setShowExpiryModal(false)}
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Billing Page */}
      {showBillingPage && (
        <BillingPage 
          onClose={() => setShowBillingPage(false)}
          onBillComplete={addBillToTodaysSales}
        />
      )}
    </div>
  );
};

const InventoryTab: React.FC<{
  inventoryItems: Array<{
    id: number;
    name: string;
    category: string;
    stock: number;
    price: number;
    unit: string;
    description: string;
  }>;
  setInventoryItems: (items: Array<{
    id: number;
    name: string;
    category: string;
    stock: number;
    price: number;
    unit: string;
    description: string;
  }>) => void;
}> = ({ inventoryItems, setInventoryItems }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchError, setSearchError] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const { toast } = useToast();

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    if (value.length > 0) {
      const result = searchQuerySchema.safeParse(value);
      if (!result.success) {
        setSearchError(result.error.errors[0].message);
      } else {
        setSearchError('');
      }
    } else {
      setSearchError('');
    }
  };

  // Get unique categories
  const categories = ['All', ...new Set(inventoryItems.map(item => item.category))];
  
  // Filter items based on search and category
  const filteredItems = inventoryItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         item.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const totalValue = filteredItems.reduce((sum, item) => sum + (item.stock * item.price), 0);
  const lowStockCount = filteredItems.filter(item => item.stock < 20).length;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h2 className="text-2xl sm:text-3xl font-bold text-foreground">Inventory Management</h2>
        <p className="text-sm text-muted-foreground mt-2">Track all medicines, syrups, bandages and medical supplies</p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-primary/10 border border-primary/20 rounded-2xl p-4 text-center">
          <p className="text-2xl sm:text-3xl font-bold text-primary">{inventoryItems.length}</p>
          <p className="text-xs sm:text-sm text-muted-foreground mt-2">Total Items</p>
        </div>
        <div className="bg-success/10 border border-success/20 rounded-2xl p-4 text-center">
          <p className="text-2xl sm:text-3xl font-bold text-success">{inventoryItems.reduce((sum, item) => sum + item.stock, 0)}</p>
          <p className="text-xs sm:text-sm text-muted-foreground mt-2">Total Stock</p>
        </div>
        <div className="bg-accent/10 border border-accent/20 rounded-2xl p-4 text-center">
          <p className="text-2xl sm:text-3xl font-bold text-accent">₹{totalValue.toLocaleString()}</p>
          <p className="text-xs sm:text-sm text-muted-foreground mt-2">Stock Value</p>
        </div>
        <div className="bg-warning/10 border border-warning/20 rounded-2xl p-4 text-center">
          <p className="text-2xl sm:text-3xl font-bold text-warning">{lowStockCount}</p>
          <p className="text-xs sm:text-sm text-muted-foreground mt-2">Low Stock</p>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="space-y-4">
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input 
            placeholder="Search medicines, syrups, bandages..." 
            className={`pl-10 ${searchError ? 'border-destructive' : ''}`}
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
          />
          {searchError && (
            <p className="text-xs text-destructive mt-1">{searchError}</p>
          )}
        </div>

        {/* Category Filter */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          {categories.map((category) => (
            <Button
              key={category}
              variant={selectedCategory === category ? 'default' : 'outline'}
              size="sm"
              className="flex-shrink-0 text-xs sm:text-sm"
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </Button>
          ))}
        </div>
      </div>

      {/* Inventory List */}
      {filteredItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12">
          <div className="w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center mb-3">
            <PackageIcon className="w-8 h-8 text-muted-foreground" />
          </div>
          <p className="text-foreground font-semibold mb-1">No Items Found</p>
          <p className="text-sm text-muted-foreground text-center">Try adjusting your search or filter criteria</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredItems.map((item) => {
            const stockPercentage = (item.stock / 100) * 100;
            const isLowStock = item.stock < 20;
            const itemValue = item.stock * item.price;
            
            return (
              <Card key={item.id} variant="elevated" className={`border ${isLowStock ? 'border-warning/30' : 'border-primary/10'}`}>
                <CardContent className="p-4 sm:p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    {/* Icon */}
                    <div className="w-14 h-14 bg-gradient-to-br from-accent/20 to-primary/10 rounded-2xl flex items-center justify-center flex-shrink-0">
                      <PillIcon className="w-7 h-7 text-accent" />
                    </div>

                    {/* Item Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-2">
                        <h3 className="font-bold text-foreground text-sm sm:text-base">{item.name}</h3>
                        <span className="text-[10px] sm:text-xs px-2 py-1 bg-primary/10 text-primary rounded-full w-fit">{item.category}</span>
                        {isLowStock && (
                          <span className="text-[10px] sm:text-xs px-2 py-1 bg-warning/10 text-warning rounded-full w-fit">⚠️ Low Stock</span>
                        )}
                      </div>
                      <p className="text-xs sm:text-sm text-muted-foreground mb-3">{item.description}</p>

                      {/* Stock Bar */}
                      <div className="mb-3">
                        <div className="flex justify-between items-center mb-1">
                          <p className="text-xs font-semibold text-foreground">{item.stock} {item.unit}</p>
                          <p className="text-xs text-muted-foreground">{Math.min(100, stockPercentage).toFixed(0)}%</p>
                        </div>
                        <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all ${
                              isLowStock ? 'bg-warning' : 'bg-success'
                            }`}
                            style={{ width: `${Math.min(100, stockPercentage)}%` }}
                          />
                        </div>
                      </div>

                      {/* Footer Info */}
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                        <div>
                          <p className="text-muted-foreground">Price</p>
                          <p className="font-semibold text-foreground">₹{item.price}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Value</p>
                          <p className="font-semibold text-foreground">₹{itemValue.toLocaleString()}</p>
                        </div>
                        <div className="hidden sm:block">
                          <p className="text-muted-foreground">ID</p>
                          <p className="font-semibold text-foreground">#SKU-{String(item.id).padStart(3, '0')}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

const OrdersTab: React.FC<{
  upcomingOrders: Array<{
    id: string;
    medicineName: string;
    quantity: number;
    unit: string;
    supplierName: string;
    expectedDate: string;
    status: 'ordered' | 'in-transit' | 'arriving-today';
    orderDate: string;
  }>;
}> = ({ upcomingOrders }) => {
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h2 className="text-2xl sm:text-3xl font-bold text-foreground">Upcoming Orders</h2>
        <p className="text-sm text-muted-foreground mt-2">Track your medicine orders and delivery dates</p>
      </div>

      {upcomingOrders.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16">
          <div className="w-20 h-20 bg-success/10 rounded-full flex items-center justify-center mb-4">
            <CheckCircleIcon className="w-10 h-10 text-success" />
          </div>
          <p className="text-foreground font-semibold text-lg mb-2">No Upcoming Orders</p>
          <p className="text-sm text-muted-foreground max-w-sm text-center">All your medicines are well stocked. Reorder items from Low Stocks to see them here.</p>
        </div>
      ) : (
        <>
          {/* Summary Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-success/10 border border-success/20 rounded-2xl p-4 text-center">
              <p className="text-2xl sm:text-3xl font-bold text-success">{upcomingOrders.length}</p>
              <p className="text-xs sm:text-sm text-muted-foreground mt-2">Total Orders</p>
            </div>
            <div className="bg-primary/10 border border-primary/20 rounded-2xl p-4 text-center">
              <p className="text-2xl sm:text-3xl font-bold text-primary">{upcomingOrders.reduce((sum, order) => sum + order.quantity, 0)}</p>
              <p className="text-xs sm:text-sm text-muted-foreground mt-2">Total Items</p>
            </div>
            <div className="bg-accent/10 border border-accent/20 rounded-2xl p-4 text-center">
              <p className="text-2xl sm:text-3xl font-bold text-accent">
                {upcomingOrders.length > 0 ? Math.min(...upcomingOrders.map(o => {
                  const today = new Date();
                  const deliveryDate = new Date(o.expectedDate);
                  return Math.ceil((deliveryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
                })) : 0}
              </p>
              <p className="text-xs sm:text-sm text-muted-foreground mt-2">Days Left</p>
            </div>
            <div className="bg-warning/10 border border-warning/20 rounded-2xl p-4 text-center">
              <p className="text-2xl sm:text-3xl font-bold text-warning">
                {upcomingOrders.filter(o => {
                  const today = new Date();
                  const deliveryDate = new Date(o.expectedDate);
                  const daysLeft = Math.ceil((deliveryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
                  return daysLeft === 0;
                }).length}
              </p>
              <p className="text-xs sm:text-sm text-muted-foreground mt-2">Arriving Today</p>
            </div>
          </div>

          {/* Orders List */}
          <div className="space-y-4">
            {upcomingOrders.map((order) => {
              const today = new Date();
              const deliveryDate = new Date(order.expectedDate);
              const daysLeft = Math.ceil((deliveryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
              const isArrivingToday = daysLeft === 0;
              const isInTransit = daysLeft > 0 && daysLeft <= 2;
              
              return (
                <Card key={order.id} variant="elevated" className="border border-success/20 hover:border-success/40 transition-all">
                  <CardContent className="p-5 sm:p-6">
                    {/* Order Header */}
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-5">
                      <div className="flex-1">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:gap-3 gap-2">
                          <h3 className="font-bold text-lg sm:text-xl text-foreground">{order.medicineName}</h3>
                          <span className={`px-3 py-1.5 rounded-full text-xs font-semibold w-fit ${
                            isArrivingToday ? 'bg-destructive/20 text-destructive' :
                            isInTransit ? 'bg-accent/20 text-accent' :
                            'bg-success/20 text-success'
                          }`}>
                            {isArrivingToday ? '🔥 Arriving Today' : isInTransit ? '📦 In Transit' : '✓ Ordered'}
                          </span>
                        </div>
                        <p className="text-sm sm:text-base text-muted-foreground mt-2">{order.quantity} {order.unit}</p>
                      </div>
                    </div>

                    {/* Order Details Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
                      <div className="bg-muted/50 rounded-lg p-3">
                        <p className="text-xs text-muted-foreground font-semibold mb-1">From Supplier</p>
                        <p className="text-sm font-semibold text-foreground line-clamp-2">{order.supplierName}</p>
                      </div>
                      <div className="bg-muted/50 rounded-lg p-3">
                        <p className="text-xs text-muted-foreground font-semibold mb-1">Expected Date</p>
                        <p className="text-sm font-semibold text-foreground">{order.expectedDate}</p>
                      </div>
                      <div className="bg-muted/50 rounded-lg p-3">
                        <p className="text-xs text-muted-foreground font-semibold mb-1">Order Date</p>
                        <p className="text-sm font-semibold text-foreground">{order.orderDate}</p>
                      </div>
                      <div className="bg-muted/50 rounded-lg p-3">
                        <p className="text-xs text-muted-foreground font-semibold mb-1">Days Left</p>
                        <p className={`text-sm font-bold ${
                          isArrivingToday ? 'text-destructive' :
                          isInTransit ? 'text-accent' :
                          'text-success'
                        }`}>{Math.max(0, daysLeft)} days</p>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="mb-4">
                      <div className="w-full h-2.5 bg-muted rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all ${
                            isArrivingToday ? 'bg-destructive' :
                            isInTransit ? 'bg-accent' :
                            'bg-success'
                          }`}
                          style={{ 
                            width: `${Math.max(0, Math.min(100, 100 - (daysLeft / 7) * 100))}%` 
                          }}
                        />
                      </div>
                    </div>

                    {/* Order ID */}
                    <p className="text-xs text-muted-foreground">Order ID: {order.id}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};

const AnalyticsTab: React.FC = () => {
  const [hoveredMonth, setHoveredMonth] = useState<string | null>(null);
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);

  // Sample analytics data
  const monthlyRevenue = [
    { month: 'Jan', revenue: 45000, orders: 120 },
    { month: 'Feb', revenue: 52000, orders: 135 },
    { month: 'Mar', revenue: 48000, orders: 128 },
    { month: 'Apr', revenue: 61000, orders: 155 },
    { month: 'May', revenue: 55000, orders: 142 },
    { month: 'Jun', revenue: 72000, orders: 185 },
  ];

  const categoryDistribution = [
    { name: 'Medicines', value: 45, color: '#3b82f6' },
    { name: 'Syrups', value: 20, color: '#10b981' },
    { name: 'First Aid', value: 18, color: '#f59e0b' },
    { name: 'Devices', value: 10, color: '#ef4444' },
    { name: 'Vitamins', value: 7, color: '#8b5cf6' },
  ];

  const topMedicines = [
    { name: 'Paracetamol 500mg', sales: 285, revenue: 4275, growth: '+12%' },
    { name: 'Amoxicillin 250mg', sales: 210, revenue: 9450, growth: '+8%' },
    { name: 'Metformin 500mg', sales: 195, revenue: 4875, growth: '+15%' },
    { name: 'Savlon Cream', sales: 165, revenue: 10725, growth: '+20%' },
    { name: 'Cough Syrup', sales: 142, revenue: 11360, growth: '+5%' },
  ];

  const monthlyMaxRevenue = Math.max(...monthlyRevenue.map(m => m.revenue));
  const totalRevenue = monthlyRevenue.reduce((sum, m) => sum + m.revenue, 0);
  const totalOrders = monthlyRevenue.reduce((sum, m) => sum + m.orders, 0);

  // Pie chart calculations
  const totalCategoryValue = categoryDistribution.reduce((sum, c) => sum + c.value, 0);
  let cumulativeAngle = 0;

  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in pb-4">
      {/* Header */}
      <div>
        <h2 className="text-2xl sm:text-3xl font-bold text-foreground">Analytics</h2>
        <p className="text-sm text-muted-foreground mt-1">Performance and sales insights</p>
      </div>

      {/* Total Revenue Card */}
      <Card variant="elevated" className="bg-gradient-to-br from-primary/20 to-primary/5 border-primary/20">
        <CardContent className="p-5 sm:p-6">
          <div className="flex items-start justify-between mb-3">
            <div>
              <p className="text-sm text-muted-foreground font-medium">Total Revenue</p>
              <p className="text-3xl sm:text-4xl font-bold text-foreground mt-2">₹{(totalRevenue / 100000).toFixed(2)}L</p>
            </div>
            <div className="w-12 h-12 bg-primary/20 rounded-lg flex items-center justify-center flex-shrink-0">
              <BarChartIcon className="w-6 h-6 text-primary" />
            </div>
          </div>
          <p className="text-xs sm:text-sm text-success font-semibold">+8.5% from last month</p>
        </CardContent>
      </Card>

      {/* Interactive Revenue Chart */}
      <Card variant="elevated">
        <CardContent className="p-4 sm:p-6">
          <h3 className="text-base sm:text-lg font-bold text-foreground mb-5">Revenue Trend (Last 6 Months)</h3>
          <div className="space-y-4 sm:space-y-5">
            {monthlyRevenue.map((item, idx) => {
              const barHeight = (item.revenue / monthlyMaxRevenue) * 100;
              const isHovered = hoveredMonth === item.month;
              const previousRevenue = idx > 0 ? monthlyRevenue[idx - 1].revenue : item.revenue;
              const revenueGrowth = ((item.revenue - previousRevenue) / previousRevenue * 100).toFixed(1);
              
              return (
                <div 
                  key={idx} 
                  className="space-y-2 cursor-pointer transition-all duration-300"
                  onMouseEnter={() => setHoveredMonth(item.month)}
                  onMouseLeave={() => setHoveredMonth(null)}
                >
                  {/* Month and Stats */}
                  <div className="flex items-center justify-between gap-2 sm:gap-3">
                    <div className="w-16 sm:w-20 flex-shrink-0">
                      <p className={`text-sm sm:text-base font-bold transition-all ${isHovered ? 'text-primary text-lg sm:text-xl' : 'text-foreground'}`}>
                        {item.month}
                      </p>
                    </div>
                    <div className={`flex-1 transition-all ${isHovered ? 'opacity-100' : 'opacity-75'}`}>
                      <div className="h-12 sm:h-14 bg-muted rounded-xl overflow-hidden relative flex items-center border-2 transition-all" style={{ borderColor: isHovered ? '#3b82f6' : 'transparent' }}>
                        {/* Bar with gradient */}
                        <div
                          className={`h-full transition-all duration-300 relative bg-gradient-to-r from-primary via-success to-accent flex items-center justify-center text-white text-xs sm:text-sm font-bold ${isHovered ? 'shadow-xl shadow-primary/50' : 'shadow-md'}`}
                          style={{ 
                            width: `${barHeight}%`,
                            transform: isHovered ? 'scaleY(1.1)' : 'scaleY(1)',
                            transformOrigin: 'center'
                          }}
                        >
                          {isHovered && <span className="relative z-10 font-bold">₹{(item.revenue / 1000).toFixed(0)}K</span>}
                        </div>
                      </div>
                    </div>
                    
                    {/* Right Stats */}
                    <div className="text-right w-20 sm:w-28 flex-shrink-0">
                      <p className={`text-sm sm:text-base font-bold transition-all ${isHovered ? 'text-primary scale-110' : 'text-foreground'}`}>
                        ₹{(item.revenue / 1000).toFixed(0)}K
                      </p>
                      <div className="flex items-center justify-end gap-1 mt-1">
                        <span className="text-xs text-muted-foreground">{item.orders}</span>
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${idx > 0 && parseFloat(revenueGrowth) >= 0 ? 'bg-success/20 text-success' : 'bg-warning/20 text-warning'}`}>
                          {idx > 0 ? (parseFloat(revenueGrowth) >= 0 ? '+' : '') + revenueGrowth + '%' : 'Base'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Tooltip on Hover */}
                  {isHovered && (
                    <div className="bg-primary/10 border border-primary/30 rounded-lg p-3 sm:p-4 animate-fade-in">
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3">
                        <div>
                          <p className="text-xs text-muted-foreground">Revenue</p>
                          <p className="text-sm sm:text-base font-bold text-primary">₹{(item.revenue / 100000).toFixed(2)}L</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Orders</p>
                          <p className="text-sm sm:text-base font-bold text-success">{item.orders}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Avg Order</p>
                          <p className="text-sm sm:text-base font-bold text-accent">₹{(item.revenue / item.orders).toFixed(0)}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Pie Chart & Top Products Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Interactive Pie Chart */}
        <Card variant="elevated">
          <CardContent className="p-4 sm:p-6">
            <h3 className="text-base sm:text-lg font-bold text-foreground mb-5">Sales by Category</h3>
            <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
              {/* Pie Chart SVG */}
              <div className="flex-shrink-0">
                <svg viewBox="0 0 140 140" width="140" height="140" className="drop-shadow-lg">
                  {/* Background circle */}
                  <circle cx="70" cy="70" r="65" fill="none" stroke="currentColor" strokeWidth="0.5" opacity="0.1" />
                  
                  {categoryDistribution.map((item, idx) => {
                    const percentage = item.value / totalCategoryValue;
                    const startAngle = cumulativeAngle;
                    const endAngle = cumulativeAngle + percentage * 360;
                    const isHovered = hoveredCategory === item.name;
                    
                    const startRad = (startAngle - 90) * (Math.PI / 180);
                    const endRad = (endAngle - 90) * (Math.PI / 180);
                    
                    const x1 = 70 + 60 * Math.cos(startRad);
                    const y1 = 70 + 60 * Math.sin(startRad);
                    const x2 = 70 + 60 * Math.cos(endRad);
                    const y2 = 70 + 60 * Math.sin(endRad);
                    
                    const largeArc = percentage > 0.5 ? 1 : 0;
                    
                    const pathData = [
                      `M 70 70`,
                      `L ${x1} ${y1}`,
                      `A 60 60 0 ${largeArc} 1 ${x2} ${y2}`,
                      'Z'
                    ].join(' ');

                    cumulativeAngle = endAngle;

                    return (
                      <g
                        key={idx}
                        className="cursor-pointer transition-all"
                        onMouseEnter={() => setHoveredCategory(item.name)}
                        onMouseLeave={() => setHoveredCategory(null)}
                      >
                        <path
                          d={pathData}
                          fill={item.color}
                          opacity={isHovered ? 1 : 0.85}
                          className="transition-all"
                          style={{
                            filter: isHovered ? `drop-shadow(0 0 8px ${item.color})` : 'none',
                            transform: isHovered ? 'scale(1.05)' : 'scale(1)',
                            transformOrigin: '70px 70px'
                          }}
                        />
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Legend */}
              <div className="flex-1 space-y-2 sm:space-y-3 w-full sm:w-auto">
                {categoryDistribution.map((item, idx) => (
                  <div 
                    key={idx} 
                    className="flex items-center gap-2 p-2 rounded-lg transition-all cursor-pointer hover:bg-muted/50"
                    onMouseEnter={() => setHoveredCategory(item.name)}
                    onMouseLeave={() => setHoveredCategory(null)}
                  >
                    <div
                      className={`w-3 h-3 rounded-full flex-shrink-0 transition-all ${hoveredCategory === item.name ? 'w-4 h-4 shadow-lg' : ''}`}
                      style={{ 
                        backgroundColor: item.color,
                        boxShadow: hoveredCategory === item.name ? `0 0 8px ${item.color}` : 'none'
                      }}
                    />
                    <span className="text-sm text-foreground flex-1">{item.name}</span>
                    <span className="text-xs font-bold text-muted-foreground">{item.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Top Selling Medicines */}
        <Card variant="elevated">
          <CardContent className="p-4 sm:p-6">
            <h3 className="text-base sm:text-lg font-bold text-foreground mb-5">Top Selling Medicines</h3>
            <div className="space-y-2 sm:space-y-3 max-h-80 overflow-y-auto">
              {topMedicines.map((medicine, idx) => (
                <div 
                  key={idx} 
                  className="flex items-center gap-3 p-3 sm:p-4 bg-muted/40 rounded-lg hover:bg-muted/60 hover:shadow-md transition-all cursor-pointer"
                >
                  <div className="w-10 h-10 bg-gradient-to-br from-primary/30 to-success/30 rounded-lg flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-bold text-primary">{idx + 1}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-foreground text-sm truncate">{medicine.name}</p>
                    <p className="text-xs text-muted-foreground mt-1">{medicine.sales} units sold</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-bold text-foreground">₹{(medicine.revenue / 1000).toFixed(1)}K</p>
                    <span className={`text-xs font-bold ${medicine.growth.startsWith('+') ? 'text-success' : 'text-warning'}`}>
                      {medicine.growth}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <Card variant="elevated" className="bg-gradient-to-br from-success/10 to-success/5 hover:shadow-lg transition-all">
          <CardContent className="p-4 sm:p-5 text-center">
            <CheckCircleIcon className="w-6 h-6 text-success mx-auto mb-2" />
            <p className="text-xs sm:text-sm text-muted-foreground font-medium">Monthly Growth</p>
            <p className="text-2xl sm:text-3xl font-bold text-success mt-2">+8.5%</p>
          </CardContent>
        </Card>
        <Card variant="elevated" className="bg-gradient-to-br from-primary/10 to-primary/5 hover:shadow-lg transition-all">
          <CardContent className="p-4 sm:p-5 text-center">
            <BarChartIcon className="w-6 h-6 text-primary mx-auto mb-2" />
            <p className="text-xs sm:text-sm text-muted-foreground font-medium">Best Month</p>
            <p className="text-2xl sm:text-3xl font-bold text-primary mt-2">₹72K</p>
          </CardContent>
        </Card>
        <Card variant="elevated" className="bg-gradient-to-br from-accent/10 to-accent/5 hover:shadow-lg transition-all">
          <CardContent className="p-4 sm:p-5 text-center">
            <TrendingUpIcon className="w-6 h-6 text-accent mx-auto mb-2" />
            <p className="text-xs sm:text-sm text-muted-foreground font-medium">6-Month Total</p>
            <p className="text-2xl sm:text-3xl font-bold text-accent mt-2">₹3.33L</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

const PharmacyProfileTab: React.FC<PharmacyProfileTabProps> = ({ onLogout, inventoryItems, setInventoryItems }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [editPharmacyInfo, setEditPharmacyInfo] = useState(false);
  const [editStoreInfo, setEditStoreInfo] = useState(false);
  const [activeTab, setActiveTab] = useState<'info' | 'settings'>('info');
  const [activeSettingModal, setActiveSettingModal] = useState<string | null>(null);

  // Notification Settings State
  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    smsNotifications: true,
  });

  // General Settings State
  const [generalSettings, setGeneralSettings] = useState({
    autoReorder: true,
    lowStockAlert: true,
    emailReceipts: true,
    businessHours: '9:00 AM - 9:00 PM',
  });

  // Inventory Edit State
  const [editingInventoryPrices, setEditingInventoryPrices] = useState(false);
  const [tempPrices, setTempPrices] = useState<{ [key: number]: number }>({});

  // Pharmacy Information State
  const [pharmacyInfo, setPharmacyInfo] = useState({
    licenseNumber: 'MH/2025/789456',
    registrationYear: '2020',
    registrationBody: 'Maharashtra Pharmacy Council',
    pharmacistName: 'Mr. Rajesh Kumar',
    pharmacistLicense: 'MPHARM/2020/45678',
    phone: '+91-98765-43210',
  });

  // Store Information State
  const [storeInfo, setStoreInfo] = useState({
    name: 'MediCare Pharmacy',
    address: '123 Medical Avenue, Healthcare District, Metro City 560001',
    city: 'Metro City',
    state: 'Maharashtra',
    pincode: '560001',
    workingHours: '9:00 AM - 9:00 PM',
    contact: '+91-80-12345678',
    gstin: '27ABCDE1234F2Z5',
    email: 'contact@medicarepharmacy.com',
  });

  const handleSavePharmacyInfo = () => {
    setEditPharmacyInfo(false);
    toast({
      title: 'Saved Successfully',
      description: 'Pharmacy information has been updated.',
    });
  };

  const handleSaveStoreInfo = () => {
    setEditStoreInfo(false);
    toast({
      title: 'Saved Successfully',
      description: 'Store information has been updated.',
    });
  };

  const handleSaveInventoryPrices = () => {
    const updatedItems = inventoryItems.map(item => ({
      ...item,
      price: tempPrices[item.id] !== undefined ? tempPrices[item.id] : item.price,
    }));
    setInventoryItems(updatedItems);
    setEditingInventoryPrices(false);
    setTempPrices({});
    setActiveSettingModal(null);
    toast({
      title: 'Saved Successfully',
      description: 'All medicine prices have been updated.',
    });
  };

  const handleSaveNotifications = () => {
    setActiveSettingModal(null);
    toast({
      title: 'Saved Successfully',
      description: 'Notification preferences have been updated.',
    });
  };

  const handleSaveGeneralSettings = () => {
    setActiveSettingModal(null);
    toast({
      title: 'Saved Successfully',
      description: 'General settings have been updated.',
    });
  };

  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in pb-4">
      {/* Profile Header Card */}
      <Card variant="elevated" className="bg-gradient-to-br from-primary/10 to-success/10">
        <CardContent className="pt-5 sm:pt-6 pb-5 sm:pb-6">
          <div className="flex flex-col sm:flex-row items-start gap-3 sm:gap-4">
            <div className="w-20 h-20 sm:w-24 sm:h-24 bg-gradient-to-br from-primary to-success rounded-2xl flex items-center justify-center shadow-lg flex-shrink-0">
              <PillIcon className="w-10 h-10 sm:w-12 sm:h-12 text-white" />
            </div>
            <div className="flex-1">
              <h2 className="text-xl sm:text-2xl font-bold text-foreground">{storeInfo.name}</h2>
              <p className="text-xs sm:text-sm text-primary font-semibold mt-1">Licensed Pharmacy</p>
              <div className="flex flex-wrap items-center gap-2 mt-2">
                <div className="inline-flex items-center gap-1 bg-success/20 px-2 sm:px-3 py-1 rounded-full">
                  <CheckCircleIcon className="w-4 h-4 text-success flex-shrink-0" />
                  <span className="text-xs font-semibold text-success">Verified Store</span>
                </div>
                <div className="inline-flex items-center gap-1 bg-accent/20 px-2 sm:px-3 py-1 rounded-full">
                  <PlusIcon className="w-4 h-4 text-accent flex-shrink-0" />
                  <span className="text-xs font-semibold text-accent">4+ years</span>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground mt-2">{storeInfo.address}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Information Tabs */}
      <div className="flex gap-2 border-b border-muted">
        <button
          onClick={() => setActiveTab('info')}
          className={`px-3 sm:px-4 py-2 text-sm sm:text-base font-semibold transition-all border-b-2 ${
            activeTab === 'info'
              ? 'border-primary text-primary'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          Information
        </button>
        <button
          onClick={() => setActiveTab('settings')}
          className={`px-3 sm:px-4 py-2 text-sm sm:text-base font-semibold transition-all border-b-2 ${
            activeTab === 'settings'
              ? 'border-primary text-primary'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          Settings
        </button>
      </div>

      {/* Information Tab */}
      {activeTab === 'info' && (
        <div className="space-y-4 sm:space-y-6">
          {/* Pharmacy Information */}
          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-base sm:text-lg font-bold text-foreground">Pharmacy Registration</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setEditPharmacyInfo(!editPharmacyInfo)}
                className="text-primary text-xs sm:text-sm"
              >
                {editPharmacyInfo ? 'Cancel' : 'Edit'}
              </Button>
            </div>
            <Card variant="elevated">
              <CardContent className={`p-4 sm:p-5 space-y-4 ${editPharmacyInfo ? 'bg-primary/5' : ''}`}>
                {editPharmacyInfo ? (
                  <>
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-muted-foreground">License Number</label>
                      <Input
                        value={pharmacyInfo.licenseNumber}
                        onChange={(e) => setPharmacyInfo({ ...pharmacyInfo, licenseNumber: e.target.value })}
                        className="h-9 text-sm"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-muted-foreground">Registration Year</label>
                      <Input
                        value={pharmacyInfo.registrationYear}
                        onChange={(e) => setPharmacyInfo({ ...pharmacyInfo, registrationYear: e.target.value })}
                        className="h-9 text-sm"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-muted-foreground">Registration Body</label>
                      <Input
                        value={pharmacyInfo.registrationBody}
                        onChange={(e) => setPharmacyInfo({ ...pharmacyInfo, registrationBody: e.target.value })}
                        className="h-9 text-sm"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-muted-foreground">Pharmacist Name</label>
                      <Input
                        value={pharmacyInfo.pharmacistName}
                        onChange={(e) => setPharmacyInfo({ ...pharmacyInfo, pharmacistName: e.target.value })}
                        className="h-9 text-sm"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-muted-foreground">Pharmacist License</label>
                      <Input
                        value={pharmacyInfo.pharmacistLicense}
                        onChange={(e) => setPharmacyInfo({ ...pharmacyInfo, pharmacistLicense: e.target.value })}
                        className="h-9 text-sm"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-muted-foreground">Phone Number</label>
                      <Input
                        value={pharmacyInfo.phone}
                        onChange={(e) => setPharmacyInfo({ ...pharmacyInfo, phone: e.target.value })}
                        className="h-9 text-sm"
                      />
                    </div>
                    <Button
                      className="w-full mt-2"
                      onClick={handleSavePharmacyInfo}
                    >
                      Save Changes
                    </Button>
                  </>
                ) : (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                      <div className="space-y-1">
                        <p className="text-xs font-semibold text-muted-foreground">License Number</p>
                        <p className="text-sm font-medium text-foreground">{pharmacyInfo.licenseNumber}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs font-semibold text-muted-foreground">Registration Year</p>
                        <p className="text-sm font-medium text-foreground">{pharmacyInfo.registrationYear}</p>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs font-semibold text-muted-foreground">Registration Body</p>
                      <p className="text-sm font-medium text-foreground">{pharmacyInfo.registrationBody}</p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                      <div className="space-y-1">
                        <p className="text-xs font-semibold text-muted-foreground">Pharmacist Name</p>
                        <p className="text-sm font-medium text-foreground">{pharmacyInfo.pharmacistName}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs font-semibold text-muted-foreground">Pharmacist License</p>
                        <p className="text-sm font-medium text-foreground">{pharmacyInfo.pharmacistLicense}</p>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs font-semibold text-muted-foreground">Contact Phone</p>
                      <p className="text-sm font-medium text-foreground">{pharmacyInfo.phone}</p>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Store Information */}
          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-base sm:text-lg font-bold text-foreground">Store Details</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setEditStoreInfo(!editStoreInfo)}
                className="text-primary text-xs sm:text-sm"
              >
                {editStoreInfo ? 'Cancel' : 'Edit'}
              </Button>
            </div>
            <Card variant="elevated">
              <CardContent className={`p-4 sm:p-5 space-y-4 ${editStoreInfo ? 'bg-success/5' : ''}`}>
                {editStoreInfo ? (
                  <>
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-muted-foreground">Store Name</label>
                      <Input
                        value={storeInfo.name}
                        onChange={(e) => setStoreInfo({ ...storeInfo, name: e.target.value })}
                        className="h-9 text-sm"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-muted-foreground">Address</label>
                      <Input
                        value={storeInfo.address}
                        onChange={(e) => setStoreInfo({ ...storeInfo, address: e.target.value })}
                        className="h-9 text-sm"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-muted-foreground">City</label>
                        <Input
                          value={storeInfo.city}
                          onChange={(e) => setStoreInfo({ ...storeInfo, city: e.target.value })}
                          className="h-9 text-sm"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-muted-foreground">State</label>
                        <Input
                          value={storeInfo.state}
                          onChange={(e) => setStoreInfo({ ...storeInfo, state: e.target.value })}
                          className="h-9 text-sm"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-muted-foreground">Pincode</label>
                      <Input
                        value={storeInfo.pincode}
                        onChange={(e) => setStoreInfo({ ...storeInfo, pincode: e.target.value })}
                        className="h-9 text-sm"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-muted-foreground">Working Hours</label>
                      <Input
                        value={storeInfo.workingHours}
                        onChange={(e) => setStoreInfo({ ...storeInfo, workingHours: e.target.value })}
                        className="h-9 text-sm"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-muted-foreground">Contact Number</label>
                      <Input
                        value={storeInfo.contact}
                        onChange={(e) => setStoreInfo({ ...storeInfo, contact: e.target.value })}
                        className="h-9 text-sm"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-muted-foreground">Email</label>
                      <Input
                        value={storeInfo.email}
                        onChange={(e) => setStoreInfo({ ...storeInfo, email: e.target.value })}
                        className="h-9 text-sm"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-muted-foreground">GSTIN</label>
                      <Input
                        value={storeInfo.gstin}
                        onChange={(e) => setStoreInfo({ ...storeInfo, gstin: e.target.value })}
                        className="h-9 text-sm"
                      />
                    </div>
                    <Button
                      className="w-full mt-2"
                      onClick={handleSaveStoreInfo}
                    >
                      Save Changes
                    </Button>
                  </>
                ) : (
                  <>
                    <div className="space-y-1">
                      <p className="text-xs font-semibold text-muted-foreground">Store Name</p>
                      <p className="text-sm font-medium text-foreground">{storeInfo.name}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs font-semibold text-muted-foreground">Address</p>
                      <p className="text-sm font-medium text-foreground">{storeInfo.address}</p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                      <div className="space-y-1">
                        <p className="text-xs font-semibold text-muted-foreground">City</p>
                        <p className="text-sm font-medium text-foreground">{storeInfo.city}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs font-semibold text-muted-foreground">State</p>
                        <p className="text-sm font-medium text-foreground">{storeInfo.state}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs font-semibold text-muted-foreground">Pincode</p>
                        <p className="text-sm font-medium text-foreground">{storeInfo.pincode}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                      <div className="space-y-1">
                        <p className="text-xs font-semibold text-muted-foreground">Working Hours</p>
                        <p className="text-sm font-medium text-foreground">{storeInfo.workingHours}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs font-semibold text-muted-foreground">Contact</p>
                        <p className="text-sm font-medium text-foreground">{storeInfo.contact}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                      <div className="space-y-1">
                        <p className="text-xs font-semibold text-muted-foreground">Email</p>
                        <p className="text-sm font-medium text-foreground text-xs">{storeInfo.email}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs font-semibold text-muted-foreground">GSTIN</p>
                        <p className="text-sm font-medium text-foreground">{storeInfo.gstin}</p>
                      </div>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Settings Tab */}
      {activeTab === 'settings' && (
        <div className="space-y-3">
          {/* Inventory Settings Card */}
          <Card 
            variant="interactive" 
            className="p-0 hover:shadow-md transition-all cursor-pointer"
            onClick={() => setActiveSettingModal(activeSettingModal === 'inventory' ? null : 'inventory')}
          >
            <CardContent className="p-3 sm:p-4">
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="w-10 h-10 bg-muted rounded-xl flex items-center justify-center flex-shrink-0 text-primary">
                  <PackageIcon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-foreground text-sm">Inventory Settings</p>
                  <p className="text-xs text-muted-foreground mt-1">Edit medicine prices & stock</p>
                </div>
                <ChevronRightIcon className={`w-5 h-5 text-muted-foreground flex-shrink-0 transition-transform ${activeSettingModal === 'inventory' ? 'rotate-90' : ''}`} />
              </div>

              {/* Expandable Inventory Settings */}
              {activeSettingModal === 'inventory' && (
                <div className="mt-4 pt-4 border-t border-muted space-y-3">
                  {editingInventoryPrices ? (
                    <>
                      <p className="text-xs font-semibold text-muted-foreground mb-3">Edit Medicine Prices</p>
                      <div className="space-y-3 max-h-96 overflow-y-auto">
                        {inventoryItems.map(item => (
                          <div key={item.id} className="flex items-center gap-2 p-2 bg-muted/30 rounded-lg">
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-foreground truncate">{item.name}</p>
                              <p className="text-xs text-muted-foreground">{item.category}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-muted-foreground">₹</span>
                              <Input
                                type="number"
                                value={tempPrices[item.id] !== undefined ? tempPrices[item.id] : item.price}
                                onChange={(e) => setTempPrices({ ...tempPrices, [item.id]: parseFloat(e.target.value) || 0 })}
                                className="w-16 h-8 text-sm"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="flex gap-2 mt-4">
                        <Button
                          className="flex-1"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSaveInventoryPrices();
                          }}
                        >
                          Save Prices
                        </Button>
                        <Button
                          variant="outline"
                          className="flex-1"
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingInventoryPrices(false);
                            setTempPrices({});
                          }}
                        >
                          Cancel
                        </Button>
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="text-xs font-semibold text-muted-foreground">Total Medicines: {inventoryItems.length}</p>
                      <Button
                        className="w-full"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingInventoryPrices(true);
                        }}
                      >
                        Edit Prices
                      </Button>
                    </>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Notifications Settings Card */}
          <Card 
            variant="interactive" 
            className="p-0 hover:shadow-md transition-all cursor-pointer"
            onClick={() => setActiveSettingModal(activeSettingModal === 'notifications' ? null : 'notifications')}
          >
            <CardContent className="p-3 sm:p-4">
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="w-10 h-10 bg-muted rounded-xl flex items-center justify-center flex-shrink-0 text-accent">
                  <BellIcon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-foreground text-sm">Notifications</p>
                  <p className="text-xs text-muted-foreground mt-1">Configure notification preferences</p>
                </div>
                <ChevronRightIcon className={`w-5 h-5 text-muted-foreground flex-shrink-0 transition-transform ${activeSettingModal === 'notifications' ? 'rotate-90' : ''}`} />
              </div>

              {/* Expandable Notifications Settings */}
              {activeSettingModal === 'notifications' && (
                <div className="mt-4 pt-4 border-t border-muted space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-foreground">Email Notifications</p>
                        <p className="text-xs text-muted-foreground mt-1">Receive alerts via email</p>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setNotificationSettings({ ...notificationSettings, emailNotifications: !notificationSettings.emailNotifications });
                        }}
                        className={`relative w-12 h-7 rounded-full transition-all ${notificationSettings.emailNotifications ? 'bg-success' : 'bg-muted'}`}
                      >
                        <div className={`absolute w-6 h-6 bg-white rounded-full top-0.5 transition-transform ${notificationSettings.emailNotifications ? 'translate-x-5.5' : 'translate-x-0.5'}`} />
                      </button>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-foreground">SMS Notifications</p>
                        <p className="text-xs text-muted-foreground mt-1">Receive alerts via SMS</p>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setNotificationSettings({ ...notificationSettings, smsNotifications: !notificationSettings.smsNotifications });
                        }}
                        className={`relative w-12 h-7 rounded-full transition-all ${notificationSettings.smsNotifications ? 'bg-success' : 'bg-muted'}`}
                      >
                        <div className={`absolute w-6 h-6 bg-white rounded-full top-0.5 transition-transform ${notificationSettings.smsNotifications ? 'translate-x-5.5' : 'translate-x-0.5'}`} />
                      </button>
                    </div>
                  </div>
                  <Button
                    className="w-full"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSaveNotifications();
                    }}
                  >
                    Save Changes
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* General Settings Card */}
          <Card 
            variant="interactive" 
            className="p-0 hover:shadow-md transition-all cursor-pointer"
            onClick={() => setActiveSettingModal(activeSettingModal === 'general' ? null : 'general')}
          >
            <CardContent className="p-3 sm:p-4">
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="w-10 h-10 bg-muted rounded-xl flex items-center justify-center flex-shrink-0 text-muted-foreground">
                  <SettingsIcon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-foreground text-sm">General Settings</p>
                  <p className="text-xs text-muted-foreground mt-1">App preferences & business settings</p>
                </div>
                <ChevronRightIcon className={`w-5 h-5 text-muted-foreground flex-shrink-0 transition-transform ${activeSettingModal === 'general' ? 'rotate-90' : ''}`} />
              </div>

              {/* Expandable General Settings */}
              {activeSettingModal === 'general' && (
                <div className="mt-4 pt-4 border-t border-muted space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-foreground">Auto Reorder</p>
                        <p className="text-xs text-muted-foreground mt-1">Auto-create orders for low stock</p>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setGeneralSettings({ ...generalSettings, autoReorder: !generalSettings.autoReorder });
                        }}
                        className={`relative w-12 h-7 rounded-full transition-all ${generalSettings.autoReorder ? 'bg-success' : 'bg-muted'}`}
                      >
                        <div className={`absolute w-6 h-6 bg-white rounded-full top-0.5 transition-transform ${generalSettings.autoReorder ? 'translate-x-5.5' : 'translate-x-0.5'}`} />
                      </button>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-foreground">Low Stock Alerts</p>
                        <p className="text-xs text-muted-foreground mt-1">Get notified of low inventory</p>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setGeneralSettings({ ...generalSettings, lowStockAlert: !generalSettings.lowStockAlert });
                        }}
                        className={`relative w-12 h-7 rounded-full transition-all ${generalSettings.lowStockAlert ? 'bg-success' : 'bg-muted'}`}
                      >
                        <div className={`absolute w-6 h-6 bg-white rounded-full top-0.5 transition-transform ${generalSettings.lowStockAlert ? 'translate-x-5.5' : 'translate-x-0.5'}`} />
                      </button>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-foreground">Email Receipts</p>
                        <p className="text-xs text-muted-foreground mt-1">Send receipts via email</p>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setGeneralSettings({ ...generalSettings, emailReceipts: !generalSettings.emailReceipts });
                        }}
                        className={`relative w-12 h-7 rounded-full transition-all ${generalSettings.emailReceipts ? 'bg-success' : 'bg-muted'}`}
                      >
                        <div className={`absolute w-6 h-6 bg-white rounded-full top-0.5 transition-transform ${generalSettings.emailReceipts ? 'translate-x-5.5' : 'translate-x-0.5'}`} />
                      </button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-muted-foreground">Business Hours</label>
                    <Input
                      value={generalSettings.businessHours}
                      onChange={(e) => setGeneralSettings({ ...generalSettings, businessHours: e.target.value })}
                      className="h-9 text-sm"
                    />
                  </div>
                  <Button
                    className="w-full"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSaveGeneralSettings();
                    }}
                  >
                    Save Changes
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Logout Button */}
      <Button
        variant="outline"
        className="w-full gap-2 text-destructive border-destructive/30 hover:bg-destructive/10 mt-4"
        onClick={onLogout}
      >
        <LogOutIcon className="w-5 h-5" />
        Sign Out
      </Button>
    </div>
  );
};

const BillingPage: React.FC<{ 
  onClose: () => void;
  onBillComplete?: (billItems: Array<{ id: string; medicineName: string; category: string; price: number; quantity: number }>, billTotal: number) => void;
}> = ({ onClose, onBillComplete }) => {
  const { toast } = useToast();
  const [patientName, setPatientName] = useState('');
  const [healthId, setHealthId] = useState('');
  const [billNumber] = useState(`BILL-${Math.random().toString(36).substr(2, 9).toUpperCase()}`);
  
  const [selectedMedicineId, setSelectedMedicineId] = useState('');
  const [selectedQuantity, setSelectedQuantity] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  
  const allMedicines = [
    { id: '1', medicineName: 'Paracetamol 500mg', category: 'Pain Relief', price: 50 },
    { id: '2', medicineName: 'Amoxicillin 250mg', category: 'Antibiotic', price: 120 },
    { id: '3', medicineName: 'Metformin 500mg', category: 'Diabetes', price: 60 },
    { id: '4', medicineName: 'Cough Syrup', category: 'Cough/Cold', price: 80 },
    { id: '5', medicineName: 'Vitamin C Tablets', category: 'Vitamins', price: 30 },
    { id: '6', medicineName: 'Aspirin 100mg', category: 'Pain Relief', price: 40 },
    { id: '7', medicineName: 'Omeprazole 20mg', category: 'Digestive', price: 35 },
    { id: '8', medicineName: 'Cetirizine 10mg', category: 'Allergy', price: 25 },
  ];

  const categories = ['All', 'Pain Relief', 'Antibiotic', 'Diabetes', 'Cough/Cold', 'Vitamins', 'Digestive', 'Allergy'];
  const [selectedCategory, setSelectedCategory] = useState('All');

  const [billItems, setBillItems] = useState<Array<{ id: string; medicineName: string; category: string; price: number; quantity: number }>>([]);

  // Combined filter: category + search query
  const filteredMedicines = allMedicines.filter(item => {
    const matchCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchSearch = item.medicineName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCategory && matchSearch;
  });

  const handleSelectMedicine = (medicineId: string) => {
    setSelectedMedicineId(medicineId);
    const medicine = allMedicines.find(m => m.id === medicineId);
    if (medicine) {
      setSearchQuery(medicine.medicineName);
    }
    setShowSuggestions(false);
  };

  const handleAddMedicine = () => {
    if (!selectedMedicineId || selectedQuantity <= 0) {
      toast({
        title: 'Invalid Selection',
        description: 'Please select a medicine and quantity',
        variant: 'destructive',
      });
      return;
    }

    const medicine = allMedicines.find(m => m.id === selectedMedicineId);
    if (!medicine) return;

    const existingItem = billItems.find(item => item.id === selectedMedicineId);
    if (existingItem) {
      setBillItems(billItems.map(item =>
        item.id === selectedMedicineId ? { ...item, quantity: item.quantity + selectedQuantity } : item
      ));
    } else {
      setBillItems([...billItems, { ...medicine, quantity: selectedQuantity }]);
    }

    setSelectedMedicineId('');
    setSelectedQuantity(1);
    setSearchQuery('');
    toast({
      title: 'Medicine Added',
      description: `${medicine.medicineName} added to bill`,
    });
  };

  const handleRemoveMedicine = (id: string) => {
    setBillItems(billItems.filter(item => item.id !== id));
  };

  const calculateTotal = (price: number, quantity: number) => price * quantity;

  const billTotal = billItems.reduce((sum, item) => sum + calculateTotal(item.price, item.quantity), 0);
  const tax = Math.round(billTotal * 0.05);
  const finalTotal = billTotal + tax;

  const handleDownloadPDF = async () => {
    if (!patientName.trim() || !healthId.trim()) {
      toast({
        title: 'Missing Information',
        description: 'Please enter patient name and health ID',
        variant: 'destructive',
      });
      return;
    }

    if (billItems.length === 0) {
      toast({
        title: 'No Items Selected',
        description: 'Please add at least one medicine to the bill',
        variant: 'destructive',
      });
      return;
    }

    try {
      const billElement = document.getElementById('bill-template');
      if (!billElement) {
        toast({
          title: 'Error',
          description: 'Bill template not found',
          variant: 'destructive',
        });
        return;
      }

      // Temporarily show element for rendering
      const originalDisplay = billElement.style.display;
      billElement.style.display = 'block';

      const canvas = await html2canvas(billElement, { 
        backgroundColor: '#ffffff',
        allowTaint: true,
        useCORS: true,
      } as any);

      // Restore original display state
      billElement.style.display = originalDisplay;

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 210;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      pdf.save(`Prescription_${patientName.replace(/\s+/g, '_')}_${billNumber}.pdf`);

      // Add bill to today's sales
      if (onBillComplete) {
        onBillComplete(billItems, billTotal);
      }

      toast({
        title: 'PDF Downloaded',
        description: 'Prescription downloaded successfully',
      });

      // Close the modal after successful download
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (error) {
      console.error('PDF generation error:', error);
      toast({
        title: 'Download Failed',
        description: 'Failed to generate PDF. Check console for details.',
        variant: 'destructive',
      });
    }
  };

  const handlePrintBill = () => {
    if (!patientName.trim() || !healthId.trim()) {
      toast({
        title: 'Missing Information',
        description: 'Please enter patient name and health ID',
        variant: 'destructive',
      });
      return;
    }

    if (billItems.length === 0) {
      toast({
        title: 'No Items Selected',
        description: 'Please add at least one medicine to the bill',
        variant: 'destructive',
      });
      return;
    }

    const billElement = document.getElementById('bill-template');
    if (!billElement) return;

    // Create a new window for printing
    const printWindow = window.open('', '', 'height=800,width=900');
    if (!printWindow) return;

    // Get the HTML content
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Print Bill - ${patientName}</title>
          <style>
            * {
              margin: 0;
              padding: 0;
              box-sizing: border-box;
            }
            body {
              font-family: Arial, sans-serif;
              padding: 20px;
              background: white;
            }
            .print-container {
              max-width: 800px;
              margin: 0 auto;
              padding: 30px;
              background: white;
            }
            .header {
              background: linear-gradient(135deg, #3b82f6 0%, #10b981 100%);
              color: white;
              padding: 20px;
              border-radius: 8px;
              margin-bottom: 20px;
            }
            .header h1 {
              font-size: 24px;
              margin-bottom: 5px;
            }
            .header p {
              font-size: 12px;
              margin: 3px 0;
            }
            .bill-title {
              text-align: center;
              color: #3b82f6;
              font-size: 28px;
              font-weight: bold;
              margin: 20px 0;
            }
            .patient-info {
              border: 2px dashed #3b82f6;
              padding: 15px;
              margin-bottom: 20px;
              border-radius: 8px;
            }
            .info-grid {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 15px;
              font-size: 14px;
            }
            .info-group label {
              font-weight: bold;
              color: #666;
              font-size: 12px;
            }
            .info-group p {
              margin-top: 3px;
              font-size: 14px;
              font-weight: 600;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin: 20px 0;
            }
            table thead {
              background: #f3f4f6;
              border-bottom: 2px solid #3b82f6;
            }
            table th {
              padding: 12px;
              text-align: left;
              font-weight: bold;
              color: #1f2937;
            }
            table td {
              padding: 10px 12px;
              border-bottom: 1px solid #e5e7eb;
            }
            table tbody tr:hover {
              background: #f9fafb;
            }
            .totals {
              margin-top: 20px;
              padding: 15px;
              border-top: 2px solid #3b82f6;
              text-align: right;
            }
            .total-row {
              display: flex;
              justify-content: space-between;
              margin: 8px 0;
              font-size: 14px;
            }
            .total-row.grand-total {
              font-size: 18px;
              font-weight: bold;
              color: #3b82f6;
              margin-top: 15px;
              padding-top: 15px;
              border-top: 2px solid #3b82f6;
            }
            .footer {
              text-align: center;
              margin-top: 30px;
              padding-top: 20px;
              border-top: 2px solid #3b82f6;
              font-size: 12px;
              color: #666;
            }
            @media print {
              body {
                padding: 0;
              }
              .print-container {
                padding: 0;
              }
              button {
                display: none;
              }
            }
          </style>
        </head>
        <body>
          <div class="print-container">
            <div class="header">
              <h1>MediCare Pharmacy</h1>
              <p>123 Medical Avenue, Healthcare District</p>
              <p>📞 +91-80-12345678 | info@medicarepharmacy.com</p>
              <p style="margin-top: 10px;">License: MH/2025/123456 | GSTIN: 27ABCDE1234F2Z5</p>
            </div>

            <div class="bill-title">MEDICINE BILL</div>

            <div class="patient-info">
              <div class="info-grid">
                <div class="info-group">
                  <label>Patient Name:</label>
                  <p>${patientName}</p>
                </div>
                <div class="info-group">
                  <label>Health ID:</label>
                  <p>${healthId}</p>
                </div>
                <div class="info-group">
                  <label>Bill No:</label>
                  <p>${billNumber}</p>
                </div>
                <div class="info-group">
                  <label>Date:</label>
                  <p>${new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: '2-digit' })}</p>
                </div>
              </div>
            </div>

            <table>
              <thead>
                <tr>
                  <th style="text-align: left;">Medicine Name</th>
                  <th style="text-align: center;">Qty</th>
                  <th style="text-align: right;">Price</th>
                  <th style="text-align: right;">Total</th>
                </tr>
              </thead>
              <tbody>
                ${billItems.map(item => `
                  <tr>
                    <td>${item.medicineName}</td>
                    <td style="text-align: center;">${item.quantity}</td>
                    <td style="text-align: right;">₹${item.price}</td>
                    <td style="text-align: right; font-weight: 600;">₹${item.price * item.quantity}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>

            <div class="totals">
              <div class="total-row">
                <span>Subtotal:</span>
                <span>₹${billTotal}</span>
              </div>
              <div class="total-row">
                <span>Tax (5%):</span>
                <span>₹${tax}</span>
              </div>
              <div class="total-row grand-total">
                <span>TOTAL AMOUNT:</span>
                <span>₹${finalTotal}</span>
              </div>
            </div>

            <div class="footer">
              <p><strong>Thank you for shopping at MediCare Pharmacy!</strong></p>
              <p>Please keep this receipt for warranty and return purposes.</p>
              <p style="margin-top: 10px;">1. Medicines sold as per prescription (if required)</p>
              <p>2. No return/exchange after 7 days</p>
              <p>3. Keep medicines in cool and dry place</p>
              <p style="margin-top: 10px;">For support: support@medicarepharmacy.com</p>
            </div>
          </div>
        </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 250);

    // Add bill to today's sales
    if (onBillComplete) {
      onBillComplete(billItems, billTotal);
    }

    toast({
      title: 'Print Dialog Opened',
      description: 'Print dialog has been opened',
    });

    // Close the modal after print
    setTimeout(() => {
      onClose();
    }, 2000);
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-[9999] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full sm:w-[90%] md:w-[80%] lg:w-[70%] h-screen sm:h-auto max-h-[95vh] bg-background flex flex-col rounded-t-2xl sm:rounded-xl overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="bg-white border-b border-primary/10 p-4 flex items-center justify-between flex-shrink-0">
          <div>
            <h2 className="text-lg font-bold text-foreground">Create Bill</h2>
            <p className="text-xs text-muted-foreground">Select medicines and patient info</p>
          </div>
          <Button variant="ghost" size="icon-sm" onClick={onClose}>
            ✕
          </Button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto">
          <div className="px-4 py-6">
            {/* Bill Card - Everything Inside */}
            <div className="bg-white rounded-xl border border-primary/20 shadow-md overflow-hidden">
              {/* Pharmacy Header */}
              <div className="bg-gradient-to-r from-primary to-success p-4 sm:p-6 text-white">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-4">
                  <div>
                    <h1 className="text-lg sm:text-xl font-bold">MediCare Pharmacy</h1>
                    <p className="text-xs sm:text-sm mt-1">123 Medical Avenue, Healthcare District</p>
                    <p className="text-xs sm:text-sm mt-1">📞 +91-80-12345678 | info@medicarepharmacy.com</p>
                  </div>
                  <div className="text-right text-xs sm:text-sm">
                    <p>License: MH/2025/123456</p>
                    <p className="mt-1">GSTIN: 27ABCDE1234F2Z5</p>
                  </div>
                </div>
              </div>

              {/* Bill Title */}
              <div className="p-4 sm:p-6 border-b border-primary/10">
                <h2 className="text-xl sm:text-2xl font-bold text-primary text-center">MEDICINE BILL</h2>
                <p className="text-xs text-muted-foreground mt-1 text-center">Prescription & Billing</p>
              </div>

              {/* Patient Info Section */}
              <div className="p-4 sm:p-6 border-b border-primary/10 bg-primary/5">
                <h3 className="font-semibold text-sm mb-4 text-foreground">Patient Information</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-muted-foreground">Patient Name *</label>
                    <Input
                      placeholder="Enter patient name"
                      value={patientName}
                      onChange={(e) => setPatientName(e.target.value)}
                      className="h-10"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-muted-foreground">Health ID *</label>
                    <Input
                      placeholder="Enter health ID"
                      value={healthId}
                      onChange={(e) => setHealthId(e.target.value)}
                      className="h-10"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-muted-foreground">Date</label>
                    <div className="h-10 flex items-center bg-white rounded-md px-3 border border-primary/10">
                      <p className="text-sm text-foreground">{new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: '2-digit' })}</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-muted-foreground">Bill No</label>
                    <div className="h-10 flex items-center bg-white rounded-md px-3 border border-primary/10">
                      <p className="text-sm font-mono text-foreground font-semibold">{billNumber}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Medicine Selection */}
              <div className="p-4 sm:p-6 border-b border-primary/10">
                <h3 className="font-semibold text-sm mb-4 text-foreground">Select Medicine & Quantity</h3>
                
                {/* Filter: Category */}
                <div className="space-y-3 mb-4">
                  <label className="text-xs font-medium text-muted-foreground">Filter by Category</label>
                  <div className="flex gap-2 overflow-x-auto pb-2">
                    {categories.map(cat => (
                      <Button
                        key={cat}
                        variant={selectedCategory === cat ? 'gradient' : 'outline'}
                        size="sm"
                        onClick={() => setSelectedCategory(cat)}
                        className="whitespace-nowrap flex-shrink-0 text-xs"
                      >
                        {cat}
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Search & Type System */}
                <div className="space-y-3 mb-4 relative">
                  <label className="text-xs font-medium text-muted-foreground">Search Medicine (Type to find)</label>
                  <div className="relative">
                    <input 
                      type="text"
                      placeholder="Type medicine name..."
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setShowSuggestions(true);
                      }}
                      onFocus={() => setShowSuggestions(true)}
                      onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                      className="w-full h-10 px-3 border border-primary/20 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                    <SearchIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                  </div>

                  {/* Suggestions Dropdown */}
                  {showSuggestions && filteredMedicines.length > 0 && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-primary/20 rounded-md shadow-lg z-50 max-h-48 overflow-y-auto">
                      {filteredMedicines.map(medicine => (
                        <button
                          key={medicine.id}
                          onMouseDown={(e) => {
                            e.preventDefault();
                            handleSelectMedicine(medicine.id);
                          }}
                          className={`w-full text-left px-3 py-2.5 hover:bg-primary/10 border-b border-primary/5 last:border-b-0 transition-colors ${
                            selectedMedicineId === medicine.id ? 'bg-primary/20' : ''
                          }`}
                        >
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <p className="text-sm font-medium text-foreground">{medicine.medicineName}</p>
                              <p className="text-xs text-muted-foreground">{medicine.category}</p>
                            </div>
                            <p className="text-sm font-semibold text-primary ml-2">₹{medicine.price}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}

                  {showSuggestions && filteredMedicines.length === 0 && searchQuery && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-primary/20 rounded-md shadow-lg z-50 p-3">
                      <p className="text-sm text-muted-foreground text-center">No medicines found matching "{searchQuery}"</p>
                    </div>
                  )}
                </div>

                {/* Selected Medicine Display */}
                {selectedMedicineId && (
                  <div className="mb-4 p-3 bg-primary/10 border border-primary/20 rounded-lg">
                    <p className="text-xs text-muted-foreground mb-1">Selected Medicine:</p>
                    <p className="text-sm font-semibold text-foreground">{searchQuery}</p>
                  </div>
                )}

                {/* Quantity & Add Button */}
                <div className="space-y-3 mb-4">
                  <label className="text-xs font-medium text-muted-foreground">Quantity</label>
                  <div className="flex gap-2">
                    <input 
                      type="number" 
                      min="1" 
                      value={selectedQuantity}
                      onChange={(e) => setSelectedQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                      className="flex-1 h-10 px-3 border border-primary/20 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                      placeholder="Qty"
                    />
                    <Button 
                      className="h-10 px-6 bg-primary text-white rounded-md flex items-center gap-2 hover:bg-primary/90"
                      onClick={handleAddMedicine}
                      disabled={!selectedMedicineId}
                    >
                      <PlusIcon className="w-4 h-4" />
                      <span className="hidden sm:inline">Add</span>
                    </Button>
                  </div>
                </div>

                {/* Selected Medicines */}
                {billItems.length > 0 && (
                  <div className="mt-6 border-t border-primary/10 pt-4">
                    <h4 className="text-sm font-semibold mb-3 text-foreground">Medicines in Bill</h4>
                    <div className="space-y-2">
                      {billItems.map(item => (
                        <div key={item.id} className="flex items-center justify-between bg-muted/30 p-3 rounded-lg">
                          <div className="flex-1">
                            <p className="text-sm font-medium text-foreground">{item.medicineName}</p>
                            <p className="text-xs text-muted-foreground">{item.quantity} x ₹{item.price} = ₹{calculateTotal(item.price, item.quantity)}</p>
                          </div>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => handleRemoveMedicine(item.id)}
                            className="text-destructive hover:bg-destructive/10"
                          >
                            <TrashIcon className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Bill Summary */}
              <div className="p-4 sm:p-6 bg-primary/5 border-t border-primary/10">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="font-semibold">₹{billTotal}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Tax (5%)</span>
                    <span className="font-semibold">₹{tax}</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold border-t border-primary/20 pt-2 mt-2">
                    <span>Total Amount</span>
                    <span className="text-primary">₹{finalTotal}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons - WITH EXTRA SPACING AND SHADOW */}
        <div className="flex-shrink-0 bg-white border-t-4 border-primary p-4 sm:p-6 shadow-2xl">
          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            <Button 
              variant="outline" 
              className="h-14 w-full text-base font-bold border-2 border-primary hover:bg-primary/5" 
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button 
              className="h-14 w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white flex items-center justify-center gap-2 hover:shadow-lg font-bold text-base transition-all" 
              onClick={handleDownloadPDF} 
              disabled={billItems.length === 0 || !patientName.trim() || !healthId.trim()}
            >
              <DownloadIcon className="w-6 h-6" />
              <span className="hidden sm:inline">Download PDF</span>
              <span className="sm:hidden">Download</span>
            </Button>
            <Button 
              className="h-14 w-full bg-gradient-to-r from-green-600 to-green-700 text-white flex items-center justify-center gap-2 hover:shadow-lg font-bold text-base transition-all" 
              onClick={handlePrintBill} 
              disabled={billItems.length === 0 || !patientName.trim() || !healthId.trim()}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4H9a2 2 0 00-2 2v2a2 2 0 002 2h6a2 2 0 002-2v-2a2 2 0 00-2-2zm-4-4h.01M9 16h.01M13 16h.01M9 20h.01M13 20h.01" />
              </svg>
              <span className="hidden sm:inline">Print Bill</span>
              <span className="sm:hidden">Print</span>
            </Button>
          </div>
        </div>

        {/* Hidden Bill Template */}
        <div id="bill-template" className="hidden">
          <BillTemplate
            patientName={patientName}
            healthId={healthId}
            billItems={billItems}
            billTotal={billTotal}
            tax={tax}
            finalTotal={finalTotal}
            billNumber={billNumber}
          />
        </div>
      </div>
    </div>
  );
};

const BillTemplate: React.FC<{
  patientName: string;
  healthId: string;
  billItems: Array<{ id: string; medicineName: string; category: string; price: number; quantity: number }>;
  billTotal: number;
  tax: number;
  finalTotal: number;
  billNumber: string;
}> = ({ patientName, healthId, billItems, billTotal, tax, finalTotal, billNumber }) => {
  const billDate = new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: '2-digit' });
  const billTime = new Date().toLocaleTimeString('en-IN');

  return (
    <div className="w-full bg-white p-6 text-foreground" style={{ fontFamily: 'Arial, sans-serif' }}>
      {/* Header - Pharmacy Details INSIDE BILL */}
      <div className="rounded-lg overflow-hidden bg-gradient-to-r from-primary to-success text-white p-6 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold">MediCare Pharmacy</h1>
            <p className="text-sm mt-1">123 Medical Avenue, Healthcare District</p>
            <p className="text-sm mt-1">📞 +91-80-12345678 | info@medicarepharmacy.com</p>
          </div>
          <div className="text-right mt-3 sm:mt-0">
            <p className="text-xs">License: MH/2025/123456</p>
            <p className="text-xs mt-1">GSTIN: 27ABCDE1234F2Z5</p>
          </div>
        </div>
      </div>

      {/* Bill Title */}
      <h2 className="text-2xl font-bold text-center text-primary mb-4">MEDICINE BILL</h2>

      {/* Bill Details */}
      <div className="grid grid-cols-4 gap-4 text-sm mb-6 bg-gray-50 p-4 rounded">
        <div>
          <p className="text-gray-600 text-xs">Bill No</p>
          <p className="font-bold">{billNumber}</p>
        </div>
        <div>
          <p className="text-gray-600 text-xs">Date</p>
          <p className="font-bold">{billDate}</p>
        </div>
        <div>
          <p className="text-gray-600 text-xs">Time</p>
          <p className="font-bold">{billTime}</p>
        </div>
        <div>
          <p className="text-gray-600 text-xs">Cashier</p>
          <p className="font-bold">Pharmacy Staff</p>
        </div>
      </div>

      {/* Patient Information */}
      <div className="mb-6 p-4 rounded border-2 border-dashed border-primary">
        <h3 className="font-bold text-sm mb-3">PATIENT INFORMATION</h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-gray-600 text-xs">Patient Name:</p>
            <p className="font-semibold">{patientName || '________________'}</p>
          </div>
          <div>
            <p className="text-gray-600 text-xs">Health ID:</p>
            <p className="font-semibold">{healthId || '________________'}</p>
          </div>
        </div>
      </div>

      {/* Items Table */}
      <div className="mb-6">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="bg-primary/10 border-b-2 border-primary">
              <th className="text-left p-3 font-bold">Medicine Name</th>
              <th className="text-center p-3 font-bold w-16">Qty</th>
              <th className="text-right p-3 font-bold w-24">Price</th>
              <th className="text-right p-3 font-bold w-24">Total</th>
            </tr>
          </thead>
          <tbody>
            {billItems.map((item, index) => (
              <tr key={index} className="border-b border-gray-200">
                <td className="p-3">{item.medicineName}</td>
                <td className="text-center p-3">{item.quantity}</td>
                <td className="text-right p-3">₹{item.price}</td>
                <td className="text-right p-3 font-semibold">₹{item.price * item.quantity}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Totals */}
      <div className="mb-6">
        <div className="flex justify-end">
          <div className="w-64">
            <div className="flex justify-between p-3 text-sm border-b">
              <span>Subtotal</span>
              <span>₹{billTotal}</span>
            </div>
            <div className="flex justify-between p-3 text-sm border-b text-gray-600">
              <span>Tax (5%)</span>
              <span>₹{tax}</span>
            </div>
            <div className="flex justify-between p-3 bg-primary/10 text-lg font-bold rounded">
              <span>TOTAL</span>
              <span className="text-primary">₹{finalTotal}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="text-center border-t-2 border-primary pt-4 text-xs text-gray-600 space-y-1">
        <p className="font-semibold">Thank you for shopping at MediCare Pharmacy!</p>
        <p>Please keep this receipt for warranty and return purposes.</p>
        <p className="text-xs mt-2">1. Medicines sold as per prescription (if required)</p>
        <p className="text-xs">2. No return/exchange after 7 days</p>
        <p className="text-xs">3. Keep medicines in cool and dry place</p>
        <p className="text-xs mt-2">support@medicarepharmacy.com</p>
      </div>
    </div>
  );
};

export default PharmacyDashboard;
