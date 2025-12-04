import React, { useState, useEffect } from 'react';
import { DollarSign, Clock, Tag, CreditCard, Smartphone, Building2, Calendar } from 'lucide-react';
import LoadingSpinner from '../Common/LoadingSpinner';
import api from '../../services/api';

const DoctorPricingDisplay = ({ doctorId }) => {
  const [pricing, setPricing] = useState(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    fetchPricing();
  }, [doctorId]);
  
  const fetchPricing = async () => {
    try {
      const res = await api.get(`/doctors/${doctorId}/pricing-info/`);
      setPricing(res.data);
    } catch (err) {
      console.error('Erreur chargement tarifs:', err);
    } finally {
      setLoading(false);
    }
  };
  
  const formatXOF = (amount) => {
    if (!amount) return '0 FCFA';
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF',
      minimumFractionDigits: 0
    }).format(amount);
  };
  
  if (loading) return <LoadingSpinner />;
  if (!pricing) return null;
  
  return (
    <div className="space-y-6">
      {/* Tarif principal */}
      <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-2xl p-6 border-2 border-primary/20">
        <div className="flex items-center gap-3 mb-3">
          <DollarSign className="w-8 h-8 text-primary" />
          <h3 className="text-lg font-bold">Tarif de consultation</h3>
        </div>
        <p className="text-4xl font-bold text-primary mb-2">
          {formatXOF(pricing.base_fee)}
        </p>
        <p className="text-sm text-base-content/70">
          Tarif standard - Peut varier selon le type de consultation
        </p>
      </div>
      
      {/* Types de consultation */}
      {pricing.consultation_types.length > 0 && (
        <div className="bg-base-200 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <Clock className="w-6 h-6 text-primary" />
            <h3 className="font-bold text-lg">Types de consultation disponibles</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {pricing.consultation_types.map((ct) => (
              <div key={ct.id} className="bg-base-100 border border-base-300 rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <p className="font-semibold">{ct.type_display}</p>
                    <p className="text-sm text-base-content/70">{ct.duration} minutes</p>
                    {ct.description && (
                      <p className="text-xs text-base-content/60 mt-1">{ct.description}</p>
                    )}
                  </div>
                  <p className="text-xl font-bold text-primary ml-4">
                    {formatXOF(ct.fee)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* Actes médicaux */}
      {pricing.medical_acts.length > 0 && (
        <div className="bg-base-200 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <Tag className="w-6 h-6 text-primary" />
            <h3 className="font-bold text-lg">Actes médicaux facturables</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {pricing.medical_acts.map((act) => (
              <div key={act.id} className="bg-base-100 border border-base-300 rounded-lg p-4">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <p className="font-semibold">{act.name}</p>
                    <span className="badge badge-outline badge-sm mt-1">
                      {act.category_display}
                    </span>
                    {act.description && (
                      <p className="text-xs text-base-content/60 mt-2">{act.description}</p>
                    )}
                  </div>
                  <p className="text-lg font-bold text-primary ml-4">
                    {formatXOF(act.price)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* Moyens de paiement */}
      <div className="bg-base-200 rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <CreditCard className="w-6 h-6 text-primary" />
          <h3 className="font-bold text-lg">Moyens de paiement acceptés</h3>
        </div>
        
        <div className="flex flex-wrap gap-2 mb-4">
          {pricing.payment_info.payment_methods?.includes('cash') && (
            <div className="badge badge-primary badge-lg gap-2">
              <DollarSign className="w-4 h-4" />
              Espèces
            </div>
          )}
          {pricing.payment_info.accepts_mobile_money && (
            <div className="badge badge-primary badge-lg gap-2">
              <Smartphone className="w-4 h-4" />
              Mobile Money
            </div>
          )}
          {pricing.payment_info.payment_methods?.includes('card') && (
            <div className="badge badge-primary badge-lg gap-2">
              <CreditCard className="w-4 h-4" />
              Carte bancaire
            </div>
          )}
          {pricing.payment_info.accepts_insurance && (
            <div className="badge badge-success badge-lg gap-2">
              <Building2 className="w-4 h-4" />
              Assurance
            </div>
          )}
          {pricing.payment_info.offers_payment_plans && (
            <div className="badge badge-info badge-lg gap-2">
              <Calendar className="w-4 h-4" />
              Paiement échelonné
            </div>
          )}
        </div>
        
        {pricing.payment_info.accepts_insurance && pricing.payment_info.insurance_partners?.length > 0 && (
          <div className="mt-4">
            <p className="text-sm font-semibold mb-2">Mutuelles partenaires :</p>
            <div className="flex flex-wrap gap-2">
              {pricing.payment_info.insurance_partners.map((ins, idx) => (
                <span key={idx} className="badge badge-success badge-outline">
                  {ins}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorPricingDisplay;
