import React from 'react';
import { Page, Text, View, Document, StyleSheet, Image } from '@react-pdf/renderer';

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 9,
    fontFamily: 'Helvetica',
    color: '#1e293b',
    backgroundColor: '#ffffff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 40,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    paddingBottom: 25,
  },
  logoContainer: {
    width: 80,
    height: 80,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  logoText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#0284c7',
  },
  companyInfo: {
    textAlign: 'right',
    marginTop: 10,
  },
  companyName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0f172a',
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  companySub: {
    color: '#64748b',
    fontSize: 9,
    marginBottom: 3,
  },
  addressBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 40,
    paddingTop: 30,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  addressSection: {
    width: '45%',
  },
  label: {
    fontSize: 7,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    color: '#94a3b8',
    marginBottom: 10,
    letterSpacing: 1.5,
  },
  addressText: {
    fontSize: 10,
    color: '#334155',
    lineHeight: 1.5,
  },
  titleContainer: {
    marginBottom: 40,
    backgroundColor: '#0f172a',
    padding: 24,
    borderRadius: 16,
    color: 'white',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#ffffff',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  number: {
    fontSize: 12,
    color: '#38bdf8',
    fontWeight: 'bold',
  },
  table: {
    marginTop: 10,
    marginBottom: 40,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#0f172a',
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
  },
  tableRow: {
    flexDirection: 'row',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    alignItems: 'center',
  },
  colDesc: { flex: 6 },
  colQty: { flex: 1, textAlign: 'center' },
  colPrice: { flex: 2, textAlign: 'right' },
  colTotal: { flex: 2, textAlign: 'right' },
  th: {
    fontSize: 7,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    color: '#ffffff',
    letterSpacing: 1,
  },
  totalsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    paddingTop: 30,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  notesBox: {
    width: '55%',
  },
  totalsBox: {
    width: '35%',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  totalLabel: {
    fontSize: 9,
    color: '#64748b',
    textTransform: 'uppercase',
    fontWeight: 'bold',
  },
  totalValue: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  grandTotal: {
    marginTop: 15,
    paddingTop: 15,
    borderTopWidth: 2,
    borderTopColor: '#0284c7',
  },
  grandValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0284c7',
  },
  signatureContainer: {
    marginTop: 40,
  },
  signatureImage: {
    width: 140,
    height: 60,
    objectFit: 'contain',
    marginTop: 10,
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 40,
    right: 40,
    textAlign: 'center',
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    paddingTop: 20,
  },
    footerText: {
      color: '#94a3b8',
      fontSize: 7,
      lineHeight: 1.5,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    paymentBox: {
      marginTop: 15,
      padding: 10,
      backgroundColor: '#f0f9ff',
      borderRadius: 8,
      borderWidth: 1,
      borderColor: '#bae6fd',
    }
  });
  
  interface Props {
    invoice: any;
    profile: any;
    client?: any;
  }
  
    export const InvoicePDF = ({ invoice, profile, client }: Props) => {
      const isModern = invoice.pdf_theme === 'modern';
      const currencyCode = invoice.currency || 'XOF';
      const currencySymbol = currencyCode === 'XOF' || currencyCode === 'XAF' ? 'FCFA' : 
                             currencyCode === 'EUR' ? '€' : 
                             currencyCode === 'USD' ? '$' : currencyCode;
      
      const formatValue = (val: number) => {
        return new Intl.NumberFormat('fr-FR', {
          minimumFractionDigits: 0,
          maximumFractionDigits: 1
        }).format(val).replace(/\u00A0/g, ' ').replace(/\u202F/g, ' ');
      };
    
      return (
        <Document>
          <Page size="A4" style={styles.page}>
            {/* Header */}
            <View style={[styles.header, isModern && { borderBottomColor: '#0ea5e9', borderBottomWidth: 3 }]}>
              <View style={styles.logoContainer}>
                {profile?.logo_url ? (
                  <Image src={profile.logo_url} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                ) : (
                  <Text style={[styles.logoText, isModern && { color: '#0ea5e9' }]}>{profile?.company_name?.charAt(0) || 'S'}</Text>
                )}
              </View>
              <View style={styles.companyInfo}>
                <Text style={[styles.companyName, isModern && { color: '#0ea5e9' }]}>{profile?.company_name || 'VOTRE ENTREPRISE'}</Text>
                {profile?.address && <Text style={styles.companySub}>{profile.address}</Text>}
                {profile?.email && <Text style={styles.companySub}>{profile.email}</Text>}
                {profile?.phone && <Text style={styles.companySub}>{profile.phone}</Text>}
                {profile?.tax_id && <Text style={styles.companySub}>IFU / NIF : {profile.tax_id}</Text>}
              </View>
            </View>
    
            {/* Title */}
            <View style={[styles.titleContainer, isModern && { backgroundColor: '#ffffff', color: '#0f172a', borderBottomWidth: 1, borderBottomColor: '#f1f5f9', borderRadius: 0, paddingHorizontal: 0 }]}>
              <Text style={[styles.title, isModern && { color: '#0f172a', fontSize: 32 }]}>{invoice.type === 'quote' ? 'Devis' : 'Facture'}</Text>
              <Text style={[styles.number, isModern && { color: '#0ea5e9' }]}># {invoice.number || invoice.invoice_number}</Text>
            </View>
  
          {/* Info Block */}
          <View style={styles.addressBox}>
            <View style={styles.addressSection}>
              <Text style={styles.label}>{invoice.type === 'quote' ? 'Destinataire' : 'Facturé à'}</Text>
              <Text style={[styles.addressText, { fontWeight: 'bold', fontSize: 12, marginBottom: 4 }]}>
                {client?.name || invoice.clients?.name || 'Client'}
              </Text>
              { (client?.company_name || invoice.clients?.company_name) && <Text style={[styles.addressText, { fontWeight: 'bold' }]}>{client?.company_name || invoice.clients?.company_name}</Text>}
              <Text style={styles.addressText}>{client?.address || invoice.clients?.address || 'Pas d\'adresse renseignée'}</Text>
              {(client?.email || invoice.clients?.email) && <Text style={styles.addressText}>{client?.email || invoice.clients?.email}</Text>}
              {(client?.phone || invoice.clients?.phone) && <Text style={styles.addressText}>{client?.phone || invoice.clients?.phone}</Text>}
            </View>
            <View style={[styles.addressSection, { textAlign: 'right' }]}>
              <Text style={styles.label}>Détails du document</Text>
              <Text style={styles.addressText}>Date {invoice.type === 'quote' ? 'du devis' : "d'émission"} : {new Date(invoice.issue_date).toLocaleDateString('fr-FR')}</Text>
              <Text style={styles.addressText}>Date {invoice.type === 'quote' ? 'de validité' : "d'échéance"} : {new Date(invoice.due_date).toLocaleDateString('fr-FR')}</Text>
              <Text style={styles.addressText}>Devise : {currencyCode}</Text>
            </View>
          </View>
  
          {/* Table */}
          <View style={styles.table}>
            <View style={styles.tableHeader}>
              <Text style={[styles.th, styles.colDesc]}>Désignation des prestations</Text>
              <Text style={[styles.th, styles.colQty]}>Qté</Text>
              <Text style={[styles.th, styles.colPrice]}>P.U ({currencySymbol})</Text>
              <Text style={[styles.th, styles.colTotal]}>Total ({currencySymbol})</Text>
            </View>
  
            {(invoice.invoice_items || invoice.items)?.map((item: any, i: number) => (
              <View key={i} style={styles.tableRow} wrap={false}>
                <Text style={[styles.addressText, styles.colDesc]}>{item.description}</Text>
                <Text style={[styles.addressText, styles.colQty]}>{item.quantity}</Text>
                <Text style={[styles.addressText, styles.colPrice]}>{formatValue(item.unit_price)}</Text>
                <Text style={[styles.addressText, styles.colTotal, { fontWeight: 'bold' }]}>{formatValue(item.amount)}</Text>
              </View>
            ))}
          </View>
  
            {/* Notes & Totals */}
            <View style={styles.totalsContainer} wrap={false}>
              <View style={styles.notesBox}>
                <Text style={styles.label}>Notes & Modalités</Text>
                <Text style={[styles.addressText, { fontSize: 8, lineHeight: 1.5, marginBottom: 10 }]}>
                  {invoice.notes || 'Règlement à réception de facture.'}
                </Text>
                
                {invoice.payment_terms && (
                  <View style={{ marginTop: 10 }}>
                    <Text style={styles.label}>Conditions de Règlement</Text>
                    <Text style={[styles.addressText, { fontSize: 8, lineHeight: 1.5 }]}>
                      {invoice.payment_terms}
                    </Text>
                  </View>
                )}
                
                {invoice.signature && (
                  <View style={styles.signatureContainer}>
                    <Text style={styles.label}>Signature & Cachet</Text>
                    <Image src={invoice.signature} style={styles.signatureImage} />
                  </View>
                )}
              </View>
            
            <View style={styles.totalsBox}>
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Sous-total HT</Text>
                <Text style={styles.totalValue}>{formatValue(invoice.subtotal)} {currencySymbol}</Text>
              </View>
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>TVA ({invoice.tax_rate}%)</Text>
                <Text style={styles.totalValue}>{formatValue(invoice.tax_amount)} {currencySymbol}</Text>
              </View>
              <View style={[styles.totalRow, styles.grandTotal]}>
                <Text style={{ fontSize: 9, color: '#0f172a', fontWeight: 'bold' }}>TOTAL TTC</Text>
                <Text style={styles.grandValue}>{formatValue(invoice.total_amount)} {currencySymbol}</Text>
              </View>
            </View>
          </View>
  
          {/* Footer */}
          <View style={styles.footer} fixed>
            {profile?.payment_info && (
              <View style={styles.paymentBox}>
                <Text style={[styles.label, { marginBottom: 4, color: '#0369a1' }]}>Informations de Règlement</Text>
                <Text style={{ fontSize: 8, color: '#0c4a6e', lineHeight: 1.4 }}>{profile.payment_info}</Text>
              </View>
            )}
            <View style={{ marginTop: 15, textAlign: 'center' }}>
              <Text style={styles.footerText}>{profile?.company_name} • {profile?.address} • {profile?.phone}</Text>
              <Text style={[styles.footerText, { marginTop: 4, color: '#cbd5e1' }]}>Ce document est une pièce comptable officielle. Merci de votre confiance.</Text>
              <Text style={[styles.footerText, { marginTop: 2, color: '#e2e8f0', fontSize: 6 }]}>Propulsé par SmartDevis Africa</Text>
            </View>
          </View>
        </Page>
      </Document>
    );
  };

