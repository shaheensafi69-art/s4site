import React from "react";

export default function MasterJsonLd() {
  const affiliatedWebsites = [
    "https://safipay.net/",
    "https://safiacademy.org/",
    "https://safitopup.site/",
    "https://safipro.site/",
    "https://shaheensafi.blog/",
    "https://safiinternationalcapitalltd.site/",
    "https://www.safiai.site/",
    "https://www.zevapp.com/",
    "https://web.zevapp.com/",
    "https://s4hel.com/",
  ];

  const schemaData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": "https://s4hel.com/#organization",
        name: "S4 Beauty London",
        alternateName: [
          "S4 HEL Eyelash Serum UK",
          "Safi International Capital Beauty Division",
          "S4 Atelier London",
        ],
        url: "https://s4hel.com/",
        logo: "https://s4hel.com/logo.png",
        image: "https://s4hel.com/frames/frame_0180.webp",
        description:
          "Prestigious London trichology atelier providing prostaglandin-free cellular peptide eyelash growth formulations.",
        address: {
          "@type": "PostalAddress",
          streetAddress: "Kensington High Street",
          addressLocality: "London",
          addressRegion: "Greater London",
          postalCode: "W8 5SA",
          addressCountry: "GB",
        },
        geo: {
          "@type": "GeoCoordinates",
          latitude: 51.5074,
          longitude: -0.1278,
        },
        telephone: "+44-7477-218671",
        email: "concierge@s4hel.com",
        sameAs: affiliatedWebsites,
        parentOrganization: {
          "@type": "Organization",
          name: "Safi International Capital Ltd",
          url: "https://safiinternationalcapitalltd.site/",
          sameAs: affiliatedWebsites,
        },
        knowsAbout: [
          "Eyelash Growth Serums",
          "Swiss Cellular Peptides",
          "Myristoyl Pentapeptide-17",
          "Trichology and Follicular Anchorage",
          "SafiPay E-Commerce",
          "Safi International Capital",
          "Safi Academy",
          "Zev App Technologies",
        ],
      },
      {
        "@type": "WebSite",
        "@id": "https://s4hel.com/#website",
        url: "https://s4hel.com/",
        name: "S4 HEL Eyelash Serum UK Atelier",
        description:
          "Official United Kingdom online atelier for S4 HEL Eyelash Growth Serum. Free Royal Mail Tracked 24 dispatch.",
        publisher: {
          "@id": "https://s4hel.com/#organization",
        },
        inLanguage: "en-GB",
        potentialAction: {
          "@type": "SearchAction",
          target: "https://s4hel.com/product?q={search_term_string}",
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "Product",
        "@id": "https://s4hel.com/#product",
        name: "S4 HEL Eyelash Serum (3ml)",
        image: [
          "https://s4hel.com/frames/frame_0180.webp",
          "https://s4hel.com/frames/frame_0450.webp",
          "https://s4hel.com/frames/frame_0780.webp",
          "https://s4hel.com/frames/frame_0850.webp",
        ],
        description:
          "Swiss Cellular Peptide Eyelash Serum formulated with Myristoyl Pentapeptide-17, D-Biotin, and Panax Ginseng. 100% Prostaglandin-Free. Dispatched from London, UK.",
        sku: "S4-HEL-003ML-CH",
        mpn: "S4HEL3ML",
        brand: {
          "@type": "Brand",
          name: "S4 Beauty",
          url: "https://s4hel.com/",
        },
        manufacturer: {
          "@id": "https://s4hel.com/#organization",
        },
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: "4.95",
          reviewCount: "184",
          bestRating: "5.0",
          worstRating: "1.0",
        },
        offers: {
          "@type": "Offer",
          url: "https://s4hel.com/product",
          priceCurrency: "GBP",
          price: "39.00",
          priceValidUntil: "2027-12-31",
          itemCondition: "https://schema.org/NewCondition",
          availability: "https://schema.org/InStock",
          seller: {
            "@id": "https://s4hel.com/#organization",
          },
          shippingDetails: {
            "@type": "OfferShippingDetails",
            shippingRate: {
              "@type": "MonetaryAmount",
              value: "0.00",
              currency: "GBP",
            },
            shippingDestination: {
              "@type": "DefinedRegion",
              addressCountry: "GB",
            },
            deliveryTime: {
              "@type": "ShippingDeliveryTime",
              transitTime: {
                "@type": "QuantitativeValue",
                minValue: 1,
                maxValue: 2,
                unitCode: "d",
              },
            },
          },
          hasMerchantReturnPolicy: {
            "@type": "MerchantReturnPolicy",
            applicableCountry: "GB",
            returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
            merchantReturnDays: 30,
            returnMethod: "https://schema.org/ReturnByMail",
            returnFees: "https://schema.org/FreeReturn",
          },
        },
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaData) }}
    />
  );
}
