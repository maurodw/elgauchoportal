import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Copy, Check, Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import { Input } from "@/components/ui/input";
import Logo from "@/components/group/Logo";
import GroupOrderCard from "@/components/admin/GroupOrderCard";
import jsPDF from "jspdf";

export default function AdminAudit() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [groupOrders, setGroupOrders] = useState([]);
  const [allPeople, setAllPeople] = useState([]);
  const [showGenerator, setShowGenerator] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedLink, setGeneratedLink] = useState(null);
  const [copied, setCopied] = useState(false);
  const [selectedOrders, setSelectedOrders] = useState([]);
  const [isDeleting, setIsDeleting] = useState(false);
  const [formData, setFormData] = useState({
    party_size: "",
    date: "",
    time: ""
  });

  useEffect(() => {
    loadGroupOrders();
  }, []);

  useEffect(() => {
    if (groupOrders.length > 0 || allPeople.length > 0) {
      setIsLoading(false);
    }
  }, [groupOrders, allPeople]);

  const loadGroupOrders = async () => {
    try {
      const orders = await base44.entities.group_orders.list('-created_date', 50);
      setGroupOrders(orders);
      
      const people = await base44.entities.group_order_people.list('', 500);
      setAllPeople(people);
    } catch (error) {
      console.error('Error loading group orders:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerate = async () => {
    const { party_size, date, time } = formData;
    
    if (!party_size || !date || !time) {
      alert("Vul alle velden in");
      return;
    }

    if (parseInt(party_size) < 7) {
      alert("Minimaal 7 personen vereist");
      return;
    }

    setIsGenerating(true);
    try {
      const reservationTime = new Date(`${date}T${time}:00`).toISOString();
      
      const response = await base44.functions.invoke('createGroupOrder', {
        party_size: parseInt(party_size),
        reservation_time: reservationTime
      });

      if (response.data?.url) {
        setGeneratedLink(response.data.url);
        setFormData({ party_size: "", date: "", time: "" });
        await loadGroupOrders();
      }
    } catch (error) {
      alert("Fout bij genereren: " + error.message);
    } finally {
      setIsGenerating(false);
    }
  };

  const copyLink = () => {
    if (generatedLink) {
      navigator.clipboard.writeText(generatedLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };



  const toggleSelectOrder = (orderId) => {
    setSelectedOrders(prev => 
      prev.includes(orderId) 
        ? prev.filter(id => id !== orderId)
        : [...prev, orderId]
    );
  };

  const handleDeleteSelected = async () => {
    if (selectedOrders.length === 0) return;
    
    if (!confirm(`Weet je zeker dat je ${selectedOrders.length} bestelling(en) wilt verwijderen?`)) {
      return;
    }

    setIsDeleting(true);
    try {
      for (const orderId of selectedOrders) {
        await base44.entities.group_order_people.filter({ group_order_id: orderId });
        const people = await base44.entities.group_order_people.list();
        for (const person of people.filter(p => p.group_order_id === orderId)) {
          await base44.entities.group_order_people.delete(person.id);
        }
        
        await base44.entities.audit_log.filter({ group_order_id: orderId });
        const logs = await base44.entities.audit_log.list();
        for (const log of logs.filter(l => l.group_order_id === orderId)) {
          await base44.entities.audit_log.delete(log.id);
        }
        
        await base44.entities.group_orders.delete(orderId);
      }
      
      setSelectedOrders([]);
      await loadGroupOrders();
    } catch (error) {
      alert("Fout bij verwijderen: " + error.message);
    } finally {
      setIsDeleting(false);
    }
  };

  const exportToPDF = (groupOrder, people) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.width;
    const pageHeight = doc.internal.pageSize.height;
    const margin = 20;
    const labelCol = margin;
    const valueCol = margin + 35;
    const lineHeight = 5;
    
    // Header
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.text("EL GAUCHO – GROEPSBESTELLING", pageWidth / 2, 15, { align: "center" });
    
    // Metadata line
    doc.setFontSize(8);
    doc.setFont(undefined, 'normal');
    const metaText = `Reservering: ${groupOrder.group_token} | Datum: ${new Date(groupOrder.reservation_time).toLocaleDateString("nl-NL")} | Tijd: ${new Date(groupOrder.reservation_time).toLocaleTimeString("nl-NL", { hour: "2-digit", minute: "2-digit" })}`;
    doc.text(metaText, pageWidth / 2, 21, { align: "center" });
    
    // Horizontal line
    doc.setLineWidth(0.3);
    doc.line(margin, 24, pageWidth - margin, 24);
    
    let y = 32;
    
    people.sort((a, b) => a.person_index - b.person_index).forEach((person) => {
      // Check if we need a new page
      if (y > pageHeight - 40) {
        doc.addPage();
        y = 20;
      }
      
      // Person header
      doc.setFontSize(11);
      doc.setFont(undefined, 'bold');
      doc.text(`Persoon ${person.person_index} — ${person.name || "Niet ingevuld"}`, margin, y);
      y += 6;
      
      doc.setFontSize(9);
      doc.setFont(undefined, 'normal');
      
      // Two-column layout for menu items
      if (person.starter) {
        doc.text("Voorgerecht:", labelCol, y);
        doc.text(person.starter, valueCol, y);
        y += lineHeight;
      }
      
      if (person.main) {
        doc.text("Hoofdgerecht:", labelCol, y);
        doc.text(person.main, valueCol, y);
        y += lineHeight;
      }
      
      if (person.doneness) {
        doc.text("Bereiding:", labelCol, y);
        doc.text(person.doneness, valueCol, y);
        y += lineHeight;
      }
      
      if (person.sides && person.sides.length > 0) {
        doc.text("Bijgerechten:", labelCol, y);
        doc.text(person.sides.join(", "), valueCol, y);
        y += lineHeight;
      }
      
      if (person.sauce) {
        doc.text("Saus:", labelCol, y);
        doc.text(person.sauce, valueCol, y);
        y += lineHeight;
      }
      
      if (person.dessert) {
        doc.text("Dessert:", labelCol, y);
        doc.text(person.dessert, valueCol, y);
        y += lineHeight;
      }
      
      if (person.diet_flags && person.diet_flags.length > 0) {
        doc.text("Dieet:", labelCol, y);
        doc.text(person.diet_flags.join(", "), valueCol, y);
        y += lineHeight;
      }
      
      if (person.allergies_text) {
        doc.text("Allergieën:", labelCol, y);
        const allergiesLines = doc.splitTextToSize(person.allergies_text, pageWidth - valueCol - margin);
        doc.text(allergiesLines, valueCol, y);
        y += lineHeight * allergiesLines.length;
      }
      
      // Notes - full width, italic
      if (person.notes) {
        y += 1;
        doc.setFont(undefined, 'italic');
        doc.setFontSize(8.5);
        doc.text("Opmerking:", margin, y);
        y += 4;
        const notesLines = doc.splitTextToSize(person.notes, pageWidth - 2 * margin);
        doc.text(notesLines, margin, y);
        y += 4 * notesLines.length;
        doc.setFont(undefined, 'normal');
        doc.setFontSize(9);
      }
      
      // Space between people
      y += 8;
    });
    
    doc.save(`El-Gaucho-Groep-${groupOrder.group_token}.pdf`);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0F0F0F] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#C5AA53] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0F0F0F]">
      {/* Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-[#C5AA53]/5 blur-[120px] rounded-full" />
      </div>

      <div className="relative max-w-6xl mx-auto px-6 py-8">
        {/* Header - Desktop */}
        <div className="hidden md:flex items-center justify-between mb-8">
          <div className="flex-1">
            <Logo />
          </div>
          <div className="flex-1 text-center">
            <h1 className="text-2xl font-bold text-[#F7F3E8] mb-1">Admin Dashboard</h1>
            <p className="text-sm text-[#B9B3A7]">
              Beheer groepsbestellingen en genereer nieuwe reserveringen
            </p>
          </div>
          <div className="flex-1"></div>
        </div>

        {/* Header - Mobile */}
        <div className="md:hidden mb-8">
          <div className="flex flex-col items-center gap-6 mb-6">
            <Logo />
            <div className="text-center">
              <h1 className="text-2xl font-bold text-[#F7F3E8] mb-1">Admin Dashboard</h1>
              <p className="text-sm text-[#B9B3A7]">
                Beheer groepsbestellingen
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mb-6">
          {/* Desktop: side by side */}
          <div className="hidden md:flex gap-3">
            <Button
              onClick={() => setShowGenerator(!showGenerator)}
              className="flex-1 bg-[#C5AA53] hover:bg-[#C5AA53]/90 text-[#0F0F0F] font-medium"
            >
              <Plus className="w-5 h-5 mr-2" />
              Nieuwe Groepsbestelling Aanmaken
            </Button>
            
            {selectedOrders.length > 0 && (
              <Button
                onClick={handleDeleteSelected}
                disabled={isDeleting}
                className="bg-[#8B1E1E] hover:bg-[#8B1E1E]/90 text-white font-medium"
              >
                {isDeleting ? "Verwijderen..." : `Verwijder (${selectedOrders.length})`}
              </Button>
            )}
          </div>

          {/* Mobile: stacked */}
          <div className="md:hidden space-y-3">
            <Button
              onClick={() => setShowGenerator(!showGenerator)}
              className="w-full bg-[#C5AA53] hover:bg-[#C5AA53]/90 text-[#0F0F0F] font-medium"
            >
              <Plus className="w-5 h-5 mr-2" />
              Nieuwe Groepsbestelling Aanmaken
            </Button>
            
            {selectedOrders.length > 0 && (
              <Button
                onClick={handleDeleteSelected}
                disabled={isDeleting}
                className="w-full bg-[#8B1E1E] hover:bg-[#8B1E1E]/90 text-white font-medium"
              >
                {isDeleting ? "Verwijderen..." : `Verwijder (${selectedOrders.length})`}
              </Button>
            )}
          </div>
        </div>

        {/* Generator Form */}
        <AnimatePresence>
          {showGenerator && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-8 overflow-hidden"
            >
              <div className="bg-[#1B1B1B] rounded-xl p-6 border border-[#C5AA53]/20">
                <h3 className="text-lg font-semibold text-[#F7F3E8] mb-4">
                  Nieuwe Reservering
                </h3>
                
                <div className="space-y-4 mb-6">
                  <div>
                    <label className="text-sm text-[#B9B3A7] mb-2 block">
                      Aantal Personen (min. 7)
                    </label>
                    <Input
                      type="number"
                      min="7"
                      value={formData.party_size}
                      onChange={(e) => setFormData({ ...formData, party_size: e.target.value })}
                      placeholder="bijv. 12"
                      className="bg-[#0F0F0F] border-[#C5AA53]/20 text-[#F7F3E8]"
                    />
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm text-[#B9B3A7] mb-2 block">
                        Datum
                      </label>
                      <Input
                        type="date"
                        value={formData.date}
                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                        className="bg-[#0F0F0F] border-[#C5AA53]/20 text-[#F7F3E8]"
                      />
                    </div>

                    <div>
                      <label className="text-sm text-[#B9B3A7] mb-2 block">
                        Tijd
                      </label>
                      <Input
                        type="time"
                        value={formData.time}
                        onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                        className="bg-[#0F0F0F] border-[#C5AA53]/20 text-[#F7F3E8]"
                      />
                    </div>
                  </div>

                  <div className="bg-[#C5AA53]/10 border border-[#C5AA53]/20 rounded-lg p-3">
                    <p className="text-xs text-[#B9B3A7]">
                      <strong className="text-[#C5AA53]">Let op:</strong> De bestelling wordt automatisch vergrendeld 24 uur voor de reserveringstijd.
                    </p>
                  </div>
                </div>

                <Button
                  onClick={handleGenerate}
                  disabled={isGenerating}
                  className="w-full bg-[#C5AA53] hover:bg-[#C5AA53]/90 text-[#0F0F0F] font-medium"
                >
                  {isGenerating ? "Genereren..." : "Bestelling Aanmaken"}
                </Button>

                {generatedLink && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-4 bg-[#0F0F0F] rounded-lg p-4 border border-[#C5AA53]/30"
                  >
                    <p className="text-sm text-[#C5AA53] font-medium mb-2">
                      ✓ Link gegenereerd!
                    </p>
                    <div className="flex gap-2">
                      <Input
                        readOnly
                        value={generatedLink}
                        className="bg-[#1B1B1B] border-[#C5AA53]/20 text-[#F7F3E8] text-sm"
                      />
                      <Button
                        onClick={copyLink}
                        className="bg-[#C5AA53] hover:bg-[#C5AA53]/90 text-[#0F0F0F] font-medium shrink-0"
                      >
                        {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      </Button>
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Group Orders */}
        {groupOrders.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16"
          >
            <p className="text-[#F7F3E8] font-medium">Nog geen groepsbestellingen</p>
            <p className="text-sm text-[#B9B3A7]/70 mt-1">
              Maak je eerste bestelling aan met de knop hierboven
            </p>
          </motion.div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {groupOrders.map((order) => {
              const orderPeople = allPeople.filter(p => p.group_order_id === order.id);
              return (
                <GroupOrderCard
                  key={order.id}
                  groupOrder={order}
                  people={orderPeople}
                  isSelected={selectedOrders.includes(order.id)}
                  onToggleSelect={() => toggleSelectOrder(order.id)}
                  onExportPDF={exportToPDF}
                />
              );
            })}
          </div>
        )}


      </div>
    </div>
  );
}