import React, { useState } from 'react';
import { BookOpen, ChevronRight, ChevronDown, FileQuestion, ArrowRight } from 'lucide-react';
import { QuestionPanelProps, Question } from '../types';
import { easyQuestions } from '../questions/easy';
import { groupByQuestions } from '../questions/groupBy';
import { joinsViewsQuestions } from '../questions/joinsViews';
import { dateQuestions } from '../questions/dateFunctions';

interface Category {
  id: string;
  name: string;
  questions: Question[];
}

const CATEGORIES: Category[] = [
  { id: 'easy', name: 'Easy', questions: easyQuestions },
  { id: 'groupby', name: 'Group By', questions: groupByQuestions },
  { id: 'joins', name: 'Joins & Views', questions: joinsViewsQuestions },
  { id: 'dates', name: 'Date Functions', questions: dateQuestions },
];

export const QuestionPanel: React.FC<QuestionPanelProps> = ({ onLoadQuestion }) => {
  const [openCategories, setOpenCategories] = useState<string[]>([]);

  const toggleCategory = (id: string) => {
    setOpenCategories(prev => 
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    );
  };

  return (
    <div className="h-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm flex flex-col transition-colors duration-200">
      <div className="px-4 py-3 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700 flex items-center gap-2 flex-none">
        <BookOpen className="w-4 h-4 text-gray-600 dark:text-gray-300" />
        <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-200">Practice Questions</h2>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        <div className="space-y-1">
          {CATEGORIES.map(category => {
            const isOpen = openCategories.includes(category.id);
            return (
              <div key={category.id} className="select-none">
                <button
                  onClick={() => toggleCategory(category.id)}
                  className="flex items-center gap-2 w-full px-2 py-2 text-xs font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700/50 rounded transition-colors"
                >
                  {isOpen ? (
                    <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
                  )}
                  <span className="uppercase tracking-wider">{category.name}</span>
                  <span className="ml-auto text-gray-400 font-normal">
                    {category.questions.length}
                  </span>
                </button>

                {isOpen && (
                  <div className="ml-2 mt-1 mb-2 space-y-1 pl-2 border-l-2 border-gray-100 dark:border-gray-700">
                    {category.questions.map(q => (
                      <div 
                        key={q.id} 
                        className="group flex flex-col gap-1 p-2 rounded hover:bg-blue-50 dark:hover:bg-blue-900/20 cursor-pointer border border-transparent hover:border-blue-100 dark:hover:border-blue-800 transition-all"
                        onClick={() => onLoadQuestion(q)}
                      >
                        <div className="flex items-start gap-2">
                          <FileQuestion className="w-3.5 h-3.5 text-blue-500 dark:text-blue-400 mt-0.5 flex-none" />
                          <span className="text-sm font-medium text-gray-700 dark:text-gray-200 group-hover:text-blue-700 dark:group-hover:text-blue-300">
                            {q.title}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 pl-5.5">
                          {q.description}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="p-3 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 text-xs text-center text-gray-400 dark:text-gray-500 flex-none">
        Click a question to load it
      </div>
    </div>
  );
};