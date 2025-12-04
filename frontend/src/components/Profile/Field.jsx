import React from 'react';

const Field = React.memo(({ icon: Icon, label, name, value, type = 'text', editable = true, isEditing, onChange, error }) => {
  return (
    <div className="bg-base-100 rounded-xl p-4 border-2 border-base-300 hover:border-primary/30 transition-colors">
      <div className="flex items-start space-x-4">
        <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
          <Icon className="h-5 w-5 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <label className="block text-sm font-semibold text-base-content/70 mb-2">
            {label}
          </label>
          {isEditing && editable ? (
            <input
              type={type}
              name={name}
              value={value}
              onChange={onChange}
              className="input input-bordered w-full border-2 focus:border-primary"
            />
          ) : (
            <p className="text-base-content font-medium">
              {value || <span className="text-base-content/40 italic">Non renseigné</span>}
            </p>
          )}
                  {error && (
                    <div className="text-sm text-error mt-2">
                      {typeof error === 'string' && <span>{error}</span>}
                      {Array.isArray(error) && (
                        <ul className="list-disc pl-4">
                          {error.map((e, i) => <li key={i}>{e}</li>)}
                        </ul>
                      )}
                      {typeof error === 'object' && !Array.isArray(error) && (
                        <div>
                          {Object.entries(error).map(([k, v]) => (
                            <div key={k} className="mt-1">
                              <strong className="capitalize">{k}:</strong>
                              {Array.isArray(v) ? (
                                <ul className="list-disc pl-4">
                                  {v.map((it, idx) => <li key={idx}>{it}</li>)}
                                </ul>
                              ) : (
                                <div>{String(v)}</div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
        </div>
      </div>
    </div>
  );
});

export default Field;
