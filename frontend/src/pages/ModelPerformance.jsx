import React, { useEffect, useState } from "react";
import Navbar from "../components/Navbar.jsx";
import Loader from "../components/Loader.jsx";
import { endpoints } from "../api/axios.js";

const metric = (label, value) => <div className="glass p-5" key={label}><p className="text-xs uppercase tracking-wide text-ink-muted">{label}</p><p className="font-display text-3xl font-bold text-ink-primary mt-2">{value == null ? "—" : `${value}%`}</p></div>;
export default function ModelPerformance(){
 const [data,setData]=useState(null),[error,setError]=useState(""),[loading,setLoading]=useState(true);
 useEffect(()=>{endpoints.modelEvaluation().then(r=>setData(r.data)).catch(e=>setError(e?.response?.data?.detail||"Unable to evaluate the model.")).finally(()=>setLoading(false));},[]);
 return <div><Navbar title="Model Performance" subtitle="Measured sentiment-classification performance on a labelled holdout sample"/><div className="p-5 md:p-8 space-y-6">
 {loading&&<Loader label="Evaluating sentiment model..."/>}{error&&<div className="glass p-5 text-sentiment-negative">{error}</div>}
 {data&&<><div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">{metric("Accuracy",data.accuracy)}{metric("Macro Precision",data.macro_precision)}{metric("Macro Recall",data.macro_recall)}{metric("Macro F1-score",data.macro_f1)}</div>
 <section className="glass p-5"><h2 className="font-display font-semibold text-ink-primary">Confusion Matrix</h2><p className="text-xs text-ink-muted mt-1 mb-4">Rows = actual class · columns = predicted class</p><div className="overflow-x-auto"><table className="w-full text-sm text-center"><thead><tr><th className="p-3 text-ink-muted">Actual ↓ / Predicted →</th>{data.labels.map(x=><th className="p-3" key={x}>{x}</th>)}</tr></thead><tbody>{data.confusion_matrix.map((row,i)=><tr className="border-t border-base-border" key={data.labels[i]}><th className="p-3 text-left">{data.labels[i]}</th>{row.map((v,j)=><td className="p-3 font-semibold" key={j}>{v}</td>)}</tr>)}</tbody></table></div></section>
 <section className="glass p-5"><h2 className="font-display font-semibold text-ink-primary mb-4">Class-wise metrics</h2><div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left text-ink-muted"><th className="p-2">Class</th><th>Precision</th><th>Recall</th><th>F1-score</th><th>Samples</th></tr></thead><tbody>{data.class_metrics.map(x=><tr className="border-t border-base-border" key={x.label}><td className="p-2 font-medium">{x.label}</td><td>{x.precision}%</td><td>{x.recall}%</td><td>{x.f1}%</td><td>{x.support}</td></tr>)}</tbody></table></div></section>
 <section className="glass p-5"><h2 className="font-display font-semibold text-ink-primary">Evaluation details</h2><p className="text-sm text-ink-muted mt-2">{data.model_name}</p><p className="text-sm text-ink-muted mt-1">Dataset: {data.evaluation_dataset} · Samples: {data.samples}</p><p className="text-sm text-ink-muted mt-3 leading-relaxed">{data.methodology}</p><p className="text-xs text-sentiment-neutral mt-3">Interpretation: this is a small 20-row demonstration benchmark. Do not present these metrics as a reliable estimate of real-world accuracy; evaluate on a larger independently labelled dataset before academic conclusions.</p></section></>}
 </div></div>;
}
